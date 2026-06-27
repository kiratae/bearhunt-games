import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateRoomCode } from "@/lib/room-code";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { gameId } = await req.json();
  if (!gameId) return NextResponse.json({ error: "gameId required" }, { status: 400 });

  const game = await prisma.game.findUnique({ where: { id: gameId, isActive: true } });
  if (!game) return NextResponse.json({ error: "Game not found" }, { status: 404 });

  const code = await generateRoomCode();
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);

  const room = await prisma.room.create({
    data: {
      code,
      gameId,
      hostId: session.user.id,
      expiresAt,
      players: {
        create: { userId: session.user.id, seat: 0 },
      },
    },
  });

  return NextResponse.json({ code: room.code }, { status: 201 });
}
