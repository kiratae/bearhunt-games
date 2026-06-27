import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LobbyClient from "@/components/lobby/LobbyClient";

export default async function LobbyPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const [games, user] = await Promise.all([
    prisma.game.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { avatar: true, displayName: true, isGuest: true },
    }),
  ]);

  return (
    <LobbyClient
      games={games}
      user={user}
      userName={session.user.name ?? ""}
    />
  );
}
