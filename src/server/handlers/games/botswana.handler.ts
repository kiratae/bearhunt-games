import { Server, Socket } from "socket.io";
import { prisma } from "@/lib/prisma";
import { roomStore, RoomServerState } from "@/server/state/room-store";
import { BotswanaGame, startNextRound } from "@/games/botswana";
import { BotswanaState, BotswanaResult, Animal } from "@/games/botswana/state";
import { getWinners } from "@/games/botswana/engine";
import { ServerToClientEvents, ClientToServerEvents } from "@/types/socket";

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

function getActiveRoom(socket: TypedSocket, code: string): RoomServerState | null {
  const room = roomStore.get(code);
  if (!room || room.status !== "ACTIVE" || !room.gameState || room.gameId !== "botswana") {
    socket.emit("room:error", { message: "No active Botswana game", code: "NO_GAME" });
    return null;
  }
  return room;
}

function persistState(room: RoomServerState, state: BotswanaState) {
  if (room.sessionId) {
    prisma.gameSession
      .update({ where: { id: room.sessionId }, data: { state: state as object } })
      .catch(console.error);
  }
}

function finishGame(code: string, room: RoomServerState, finalState: BotswanaState) {
  room.status = "FINISHED";
  if (room.sessionId) {
    prisma.gameSession
      .update({ where: { id: room.sessionId }, data: { state: finalState as object, endedAt: new Date() } })
      .catch(console.error);
    prisma.room
      .update({ where: { code }, data: { status: "FINISHED" } })
      .catch(console.error);
  }
}

export function registerBotswanaHandler(io: TypedServer, socket: TypedSocket) {
  const user = socket.data.user as { id: string; displayName: string };

  socket.on("botswana:play_card", ({ code, cardIndex }) => {
    const room = getActiveRoom(socket, code);
    if (!room) return;

    const state = room.gameState as BotswanaState;
    if (state.currentPlayerId !== user.id) {
      socket.emit("room:error", { message: "Not your turn", code: "NOT_YOUR_TURN" });
      return;
    }
    if (state.turnPhase !== "play_card") {
      socket.emit("room:error", { message: "Take a figurine first", code: "WRONG_PHASE" });
      return;
    }

    const newState = BotswanaGame.applyAction(state, {
      type: "play_card",
      playerId: user.id,
      payload: { cardIndex },
    }) as BotswanaState;

    room.gameState = newState;
    io.to(code).emit("botswana:state", newState);

    if (newState.phase === "round_end") {
      const result: BotswanaResult = { scores: newState.scores, winners: getWinners(newState.scores) };
      io.to(code).emit("botswana:round_end", { result, finalState: newState });

      if (newState.currentRound >= newState.totalRounds) {
        finishGame(code, room, newState);
      } else {
        persistState(room, newState);
      }
    }
  });

  socket.on("botswana:take_figurine", ({ code, animal }) => {
    const room = getActiveRoom(socket, code);
    if (!room) return;

    const state = room.gameState as BotswanaState;
    if (state.currentPlayerId !== user.id) {
      socket.emit("room:error", { message: "Not your turn", code: "NOT_YOUR_TURN" });
      return;
    }
    if (state.turnPhase !== "take_figurine") {
      socket.emit("room:error", { message: "Play a card first", code: "WRONG_PHASE" });
      return;
    }

    const newState = BotswanaGame.applyAction(state, {
      type: "take_figurine",
      playerId: user.id,
      payload: { animal: animal as Animal },
    }) as BotswanaState;

    room.gameState = newState;
    io.to(code).emit("botswana:state", newState);

    if (newState.phase === "round_end") {
      const result: BotswanaResult = { scores: newState.scores, winners: getWinners(newState.scores) };
      io.to(code).emit("botswana:round_end", { result, finalState: newState });

      if (newState.currentRound >= newState.totalRounds) {
        finishGame(code, room, newState);
      } else {
        persistState(room, newState);
      }
    }
  });

  socket.on("botswana:next_round", ({ code }) => {
    const room = getActiveRoom(socket, code);
    if (!room) return;

    if (room.hostId !== user.id) {
      socket.emit("room:error", { message: "Only the host can start the next round", code: "FORBIDDEN" });
      return;
    }

    const state = room.gameState as BotswanaState;
    if (state.phase !== "round_end") {
      socket.emit("room:error", { message: "Round not over yet", code: "WRONG_PHASE" });
      return;
    }
    if (state.currentRound >= state.totalRounds) {
      socket.emit("room:error", { message: "All rounds are done", code: "GAME_OVER" });
      return;
    }

    const newState = startNextRound(state);
    room.gameState = newState;
    io.to(code).emit("botswana:state", newState);
    persistState(room, newState);
  });
}
