"use client";
import { useBlackjack } from "@/hooks/useBlackjack";

interface Props {
  code: string;
  isMyTurn: boolean;
  canDouble: boolean;
  phase: string;
}

export default function ActionBar({ code, isMyTurn, canDouble, phase }: Props) {
  const { hit, stand, double: doubleDown } = useBlackjack(code);

  if (phase !== "player_turn" || !isMyTurn) {
    return (
      <div className="text-center text-gray-500 text-sm py-4">
        {phase === "dealer_turn" ? "Dealer is playing…" : "Waiting for your turn…"}
      </div>
    );
  }

  return (
    <div className="flex gap-3 justify-center py-4">
      <button
        onClick={hit}
        className="bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-xl transition"
      >
        Hit
      </button>
      <button
        onClick={stand}
        className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold px-6 py-3 rounded-xl transition"
      >
        Stand
      </button>
      {canDouble && (
        <button
          onClick={doubleDown}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition"
        >
          Double
        </button>
      )}
    </div>
  );
}
