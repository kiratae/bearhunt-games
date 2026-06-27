import { Server, Socket } from "socket.io";
import { prisma } from "@/lib/prisma";
import { roomStore } from "@/server/state/room-store";
import { GAME_REGISTRY } from "@/games/registry";
import { ServerToClientEvents, ClientToServerEvents } from "@/types/socket";

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export function registerRoomHandler(io: TypedServer, socket: TypedSocket) {
  const user = socket.data.user as { id: string; displayName: string };

  socket.on("room:join", async ({ code }) => {
    try {
      const dbRoom = await prisma.room.findUnique({
        where: { code },
        include: { game: true, players: { include: { user: true } } },
      });

      if (!dbRoom) {
        socket.emit("room:error", { message: "Room not found", code: "NOT_FOUND" });
        return;
      }
      if (dbRoom.status === "FINISHED") {
        socket.emit("room:error", { message: "Room has ended", code: "FINISHED" });
        return;
      }

      let serverRoom = roomStore.get(code);

      const SESSION_EXPIRY_MS = 2 * 60 * 60 * 1000; // 2 hours

      if (!serverRoom) {
        // Restore active session from DB if room was evicted from memory
        const activeSession = dbRoom.status === "ACTIVE"
          ? await prisma.gameSession.findFirst({
              where: { roomId: dbRoom.id, endedAt: null },
              orderBy: { startedAt: "desc" },
            })
          : null;

        const isStale = !!activeSession && (Date.now() - new Date(activeSession.startedAt).getTime() > SESSION_EXPIRY_MS);
        if (isStale) {
          await prisma.gameSession.delete({ where: { id: activeSession!.id } });
          await prisma.room.update({ where: { code }, data: { status: "WAITING" } });
        }

        serverRoom = {
          roomId: dbRoom.id,
          code,
          gameId: dbRoom.gameId,
          hostId: dbRoom.hostId,
          status: isStale ? "WAITING" : (dbRoom.status as "WAITING" | "ACTIVE" | "FINISHED"),
          players: [],
          gameState: isStale ? null : (activeSession ? (activeSession.state as unknown) : null),
          sessionId: isStale ? null : (activeSession?.id ?? null),
        };
        roomStore.set(code, serverRoom);
      }

      const isAlreadyIn = serverRoom.players.some((p) => p.userId === user.id);
      if (!isAlreadyIn) {
        if (serverRoom.status === "ACTIVE") {
          // Allow reconnection if the player was already in this game
          const dbPlayer = await prisma.roomPlayer.findUnique({
            where: { roomId_userId: { roomId: dbRoom.id, userId: user.id } },
          });
          if (!dbPlayer) {
            socket.emit("room:error", { message: "Game already in progress", code: "IN_PROGRESS" });
            return;
          }
          serverRoom.players.push({ userId: user.id, displayName: user.displayName, seat: dbPlayer.seat, socketId: socket.id });
        } else {
          const maxPlayers = dbRoom.game.maxPlayers;
          if (serverRoom.players.length >= maxPlayers) {
            socket.emit("room:error", { message: "Room is full", code: "FULL" });
            return;
          }

          const seat = serverRoom.players.length;
          serverRoom.players.push({ userId: user.id, displayName: user.displayName, seat, socketId: socket.id });

          await prisma.roomPlayer.upsert({
            where: { roomId_userId: { roomId: dbRoom.id, userId: user.id } },
            update: {},
            create: { roomId: dbRoom.id, userId: user.id, seat },
          });
        }
      } else {
        const existing = serverRoom.players.find((p) => p.userId === user.id);
        if (existing) existing.socketId = socket.id;
      }

      socket.join(code);

      const roomInfo = {
        id: dbRoom.id,
        code,
        gameId: dbRoom.gameId,
        hostId: dbRoom.hostId,
        status: serverRoom.status,
      };
      const players = serverRoom.players.map((p) => ({
        userId: p.userId,
        displayName: p.displayName,
        seat: p.seat,
      }));

      socket.emit("room:joined", { room: roomInfo, players });
      socket.to(code).emit("room:updated", { players, status: serverRoom.status });

      if (serverRoom.status === "ACTIVE" && serverRoom.gameState && serverRoom.sessionId) {
        socket.emit("room:started", { sessionId: serverRoom.sessionId, gameState: serverRoom.gameState });
      }
    } catch (err) {
      console.error("room:join error", err);
      socket.emit("room:error", { message: "Server error", code: "SERVER_ERROR" });
    }
  });

  socket.on("room:start", async ({ code, config }) => {
    const serverRoom = roomStore.get(code);
    if (!serverRoom) {
      socket.emit("room:error", { message: "Room not found", code: "NOT_FOUND" });
      return;
    }
    if (serverRoom.hostId !== user.id) {
      socket.emit("room:error", { message: "Only the host can start the game", code: "FORBIDDEN" });
      return;
    }
    if (serverRoom.status !== "WAITING") {
      socket.emit("room:error", { message: "Game already started", code: "ALREADY_STARTED" });
      return;
    }
    if (serverRoom.players.length < 2) {
      socket.emit("room:error", { message: "Need at least 2 players", code: "NOT_ENOUGH_PLAYERS" });
      return;
    }

    const gameModule = GAME_REGISTRY[serverRoom.gameId];
    if (!gameModule) {
      socket.emit("room:error", { message: "Unknown game", code: "UNKNOWN_GAME" });
      return;
    }

    const playerInfos = serverRoom.players.map((p) => ({
      userId: p.userId,
      displayName: p.displayName,
      seat: p.seat,
    }));

    // Delete any leftover sessions for this room before starting fresh
    await prisma.gameSession.deleteMany({ where: { roomId: serverRoom.roomId } });

    const gameState = gameModule.createInitialState(playerInfos, code, config);
    const session = await prisma.gameSession.create({
      data: { roomId: serverRoom.roomId, gameId: serverRoom.gameId, state: gameState as object },
    });

    serverRoom.status = "ACTIVE";
    serverRoom.gameState = gameState;
    serverRoom.sessionId = session.id;

    await prisma.room.update({ where: { code }, data: { status: "ACTIVE" } });

    io.to(code).emit("room:started", { sessionId: session.id, gameState });
  });

  socket.on("room:leave", ({ code }) => {
    socket.leave(code);
    roomStore.removePlayer(code, user.id);
    const serverRoom = roomStore.get(code);
    if (serverRoom) {
      const players = serverRoom.players.map((p) => ({
        userId: p.userId,
        displayName: p.displayName,
        seat: p.seat,
      }));
      socket.to(code).emit("room:updated", { players, status: serverRoom.status });
    }
  });

  socket.on("room:reset", async ({ code }) => {
    try {
      const serverRoom = roomStore.get(code);
      if (!serverRoom) {
        socket.emit("room:error", { message: "Room not found", code: "NOT_FOUND" });
        return;
      }
      if (serverRoom.hostId !== user.id) {
        socket.emit("room:error", { message: "Only the host can reset the game", code: "FORBIDDEN" });
        return;
      }
      if (serverRoom.status !== "ACTIVE") {
        socket.emit("room:error", { message: "No active session to reset", code: "NOT_ACTIVE" });
        return;
      }

      await prisma.gameSession.deleteMany({ where: { roomId: serverRoom.roomId } });
      await prisma.room.update({ where: { code }, data: { status: "WAITING" } });

      serverRoom.status = "WAITING";
      serverRoom.gameState = null;
      serverRoom.sessionId = null;

      io.to(code).emit("room:reset");
    } catch (err) {
      console.error("room:reset error", err);
      socket.emit("room:error", { message: "Server error", code: "SERVER_ERROR" });
    }
  });

  socket.on("disconnect", () => {
    const code = roomStore.findCodeBySocketId(socket.id);
    if (!code) return;
    const room = roomStore.get(code);
    if (!room) return;
    const player = room.players.find((p) => p.socketId === socket.id);
    if (!player) return;
    roomStore.removePlayer(code, player.userId);
    const updated = roomStore.get(code);
    if (updated) {
      const players = updated.players.map((p) => ({
        userId: p.userId,
        displayName: p.displayName,
        seat: p.seat,
      }));
      socket.to(code).emit("room:updated", { players, status: updated.status });
    }
  });
}
