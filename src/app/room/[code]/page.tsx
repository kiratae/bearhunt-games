"use client";
import { use } from "react";
import { useSession } from "next-auth/react";
import { useRoom } from "@/hooks/useRoom";
import WaitingRoom from "@/components/room/WaitingRoom";
import BlackjackTable from "@/components/games/blackjack/BlackjackTable";
import BotswanaTable from "@/components/games/botswana/BotswanaTable";
import { BlackjackState } from "@/games/blackjack/state";
import { BotswanaState } from "@/games/botswana/state";

export default function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const { data: session } = useSession();
  const { room, players, gameState, error, startGame, resetGame } = useRoom(code);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-center">
          <p className="text-red-400 text-xl mb-4">{error}</p>
          <a href="/lobby" className="text-indigo-400 hover:underline">
            Back to lobby
          </a>
        </div>
      </div>
    );
  }

  if (!room || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-gray-400">Connecting…</div>
      </div>
    );
  }

  if (room.status === "WAITING") {
    return (
      <WaitingRoom
        room={room}
        players={players}
        currentUserId={session.user.id}
        onStart={startGame}
      />
    );
  }

  if (gameState && room.gameId === "blackjack") {
    return (
      <BlackjackTable
        state={gameState as BlackjackState}
        currentUserId={session.user.id}
        code={code}
        isHost={room.hostId === session.user.id}
        onReset={resetGame}
      />
    );
  }

  if (gameState && room.gameId === "botswana") {
    return (
      <BotswanaTable
        state={gameState as BotswanaState}
        currentUserId={session.user.id}
        code={code}
        isHost={room.hostId === session.user.id}
        onReset={resetGame}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="text-gray-400">Loading game…</div>
    </div>
  );
}
