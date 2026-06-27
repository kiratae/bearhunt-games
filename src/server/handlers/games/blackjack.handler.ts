import { Server, Socket } from "socket.io";
import { prisma } from "@/lib/prisma";
import { roomStore } from "@/server/state/room-store";
import { BlackjackGame } from "@/games/blackjack";
import { ServerToClientEvents, ClientToServerEvents } from "@/types/socket";
import { BlackjackState, RoundResult } from "@/games/blackjack/state";

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

type BlackjackAction = "hit" | "stand" | "double";

function handleAction(io: TypedServer, socket: TypedSocket, user: { id: string }, code: string, action: BlackjackAction) {
  const room = roomStore.get(code);
  if (!room || room.status !== "ACTIVE" || !room.gameState || room.gameId !== "blackjack") {
    socket.emit("room:error", { message: "No active blackjack game", code: "NO_GAME" });
    return;
  }

  const gameState = room.gameState as BlackjackState;
  if (gameState.activePlayerId !== user.id) {
    socket.emit("room:error", { message: "Not your turn", code: "NOT_YOUR_TURN" });
    return;
  }

  const newState = BlackjackGame.applyAction(gameState, {
    type: action,
    playerId: user.id,
  });

  room.gameState = newState;

  io.to(code).emit("blackjack:state", newState);

  if (newState.phase === "round_end") {
    const result: RoundResult = { outcomes: newState.outcomes };
    io.to(code).emit("blackjack:round_end", { result, finalState: newState });

    if (room.sessionId) {
      prisma.gameSession
        .update({
          where: { id: room.sessionId },
          data: { state: newState as object, endedAt: new Date() },
        })
        .catch(console.error);

      prisma.room
        .update({ where: { code }, data: { status: "FINISHED" } })
        .catch(console.error);

      room.status = "FINISHED";
    }
  }
}

export function registerBlackjackHandler(io: TypedServer, socket: TypedSocket) {
  const user = socket.data.user as { id: string; displayName: string };

  socket.on("blackjack:hit", ({ code }) => handleAction(io, socket, user, code, "hit"));
  socket.on("blackjack:stand", ({ code }) => handleAction(io, socket, user, code, "stand"));
  socket.on("blackjack:double", ({ code }) => handleAction(io, socket, user, code, "double"));
}
