"use client";
import { useState } from "react";
import { PlayerInfo, RoomInfo } from "@/types/socket";
import { useLanguage } from "@/lib/i18n";

interface Props {
  room: RoomInfo;
  players: PlayerInfo[];
  currentUserId: string;
  onStart: (config?: Record<string, unknown>) => void;
}

export default function WaitingRoom({ room, players, currentUserId, onStart }: Props) {
  const [copied, setCopied] = useState(false);
  const [rounds, setRounds] = useState(3);
  const { t } = useLanguage();

  const isHost = room.hostId === currentUserId;
  const isBotswana = room.gameId === "botswana";
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/room/${room.code}` : "";

  function copyLink() {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleStart() {
    const config = isBotswana ? { rounds } : undefined;
    onStart(config);
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <div className="bg-gray-900 rounded-2xl p-8 w-full max-w-md shadow-xl">
        <h1 className="text-2xl font-bold text-white mb-2">{t.waitingRoom.title}</h1>
        <p className="text-gray-400 text-sm mb-6">{t.waitingRoom.subtitle}</p>

        <div className="bg-gray-800 rounded-xl p-4 flex items-center justify-between mb-4">
          <span className="text-3xl font-mono font-bold text-indigo-400 tracking-widest">{room.code}</span>
          <button onClick={copyLink} className="text-sm text-gray-400 hover:text-white transition">
            {copied ? t.waitingRoom.copied : t.waitingRoom.copyLink}
          </button>
        </div>

        <div className="mb-6">
          <h2 className="text-sm text-gray-500 uppercase tracking-wider mb-2">
            {t.waitingRoom.playersCount} ({players.length})
          </h2>
          <ul className="space-y-2">
            {players.map((p) => (
              <li key={p.userId} className="flex items-center gap-2 text-white">
                <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                {p.displayName}
                {p.userId === room.hostId && (
                  <span className="text-xs text-indigo-400 ml-1">{t.waitingRoom.host}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {isHost && isBotswana && (
          <div className="mb-4 bg-gray-800 rounded-xl p-4 flex items-center justify-between">
            <label className="text-sm text-gray-300 font-medium">{t.waitingRoom.numberOfRounds}</label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRounds((r) => Math.max(1, r - 1))}
                className="w-7 h-7 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-lg flex items-center justify-center"
              >
                −
              </button>
              <span className="text-white font-bold w-5 text-center">{rounds}</span>
              <button
                onClick={() => setRounds((r) => Math.min(20, r + 1))}
                className="w-7 h-7 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-lg flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>
        )}

        {isHost && (
          <button
            onClick={handleStart}
            disabled={players.length < 2}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition"
          >
            {players.length < 2 ? t.waitingRoom.waitingForPlayers : t.waitingRoom.startGame}
          </button>
        )}
        {!isHost && (
          <p className="text-center text-gray-500 text-sm">{t.waitingRoom.waitingForHost}</p>
        )}
      </div>
    </div>
  );
}
