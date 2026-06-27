import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { code } = await params;
  const room = await prisma.room.findUnique({
    where: { code },
    include: {
      game: true,
      players: {
        include: { user: { select: { id: true, displayName: true } } },
        orderBy: { seat: "asc" },
      },
    },
  });

  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  return NextResponse.json({
    id: room.id,
    code: room.code,
    gameId: room.gameId,
    gameName: room.game.name,
    hostId: room.hostId,
    status: room.status,
    players: room.players.map((p) => ({
      userId: p.user.id,
      displayName: p.user.displayName,
      seat: p.seat,
    })),
  });
}
