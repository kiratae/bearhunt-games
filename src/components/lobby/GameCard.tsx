"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n";

interface Game {
  id: string;
  name: string;
  description: string | null;
  minPlayers: number;
  maxPlayers: number;
}

const GAME_ICONS: Record<string, string> = {
  blackjack: "🃏",
  botswana: "🦁",
};

export default function GameCard({ game }: { game: Game }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [joinCode, setJoinCode] = useState("");

  async function hostGame() {
    setLoading(true);
    const res = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId: game.id }),
    });
    if (res.ok) {
      const { code } = await res.json();
      router.push(`/room/${code}`);
    } else {
      setLoading(false);
    }
  }

  function handleJoin(e: FormEvent) {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code) router.push(`/room/${code}`);
  }

  return (
    <div className="bg-gray-900 rounded-2xl p-6 flex flex-col gap-4 border border-gray-800 hover:border-indigo-600 transition">
      <div className="text-4xl">{GAME_ICONS[game.id] ?? "🎲"}</div>
      <div>
        <h2 className="text-xl font-bold text-white">{game.name}</h2>
        <p className="text-gray-400 text-sm mt-1">
          {game.description ?? `${game.minPlayers}–${game.maxPlayers} ${t.gameCard.players}`}
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <span className="text-xs text-gray-500">{game.minPlayers}–{game.maxPlayers} {t.gameCard.players}</span>

        {showJoin ? (
          <form onSubmit={handleJoin} className="flex gap-2">
            <input
              autoFocus
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder={t.gameCard.roomCode}
              maxLength={10}
              className="flex-1 min-w-0 bg-gray-800 text-white rounded-lg px-3 py-2 text-sm font-mono uppercase tracking-widest placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={!joinCode.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold px-3 py-2 rounded-lg transition"
            >
              {t.gameCard.join}
            </button>
            <button
              type="button"
              onClick={() => { setShowJoin(false); setJoinCode(""); }}
              className="text-gray-500 hover:text-white px-2 transition"
            >
              ✕
            </button>
          </form>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setShowJoin(true)}
              className="flex-1 border border-gray-600 hover:border-indigo-500 text-gray-300 hover:text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
            >
              {t.gameCard.joinGame}
            </button>
            <button
              onClick={hostGame}
              disabled={loading}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
            >
              {loading ? t.gameCard.creating : t.gameCard.hostGame}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
