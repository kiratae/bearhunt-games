import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { registerRoomHandler } from "./handlers/room.handler";
import { registerBlackjackHandler } from "./handlers/games/blackjack.handler";
import { registerBotswanaHandler } from "./handlers/games/botswana.handler";
import { ServerToClientEvents, ClientToServerEvents } from "@/types/socket";

export function createSocketServer(httpServer: HttpServer) {
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: process.env.NEXTAUTH_URL ?? "http://localhost:3000",
      credentials: true,
    },
    path: "/api/socketio",
  });

  io.use(async (socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie ?? "";
      const cookies = Object.fromEntries(
        cookieHeader.split(";").map((c) => {
          const [k, ...v] = c.trim().split("=");
          return [k, v.join("=")];
        })
      );

      const token = await getToken({
        req: {
          headers: { cookie: cookieHeader },
          cookies,
        } as Parameters<typeof getToken>[0]["req"],
        secret: process.env.NEXTAUTH_SECRET!,
      });

      if (!token?.id) {
        next(new Error("Unauthorized"));
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: token.id as string },
        select: { id: true, displayName: true },
      });

      if (!user) {
        next(new Error("User not found"));
        return;
      }

      socket.data.user = user;
      next();
    } catch (err) {
      next(new Error("Auth error"));
    }
  });

  io.on("connection", (socket) => {
    registerRoomHandler(io, socket);
    registerBlackjackHandler(io, socket);
    registerBotswanaHandler(io, socket);
  });

  return io;
}
