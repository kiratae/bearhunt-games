"use client";
import { BlackjackState } from "@/games/blackjack/state";
import Hand from "./Hand";
import ActionBar from "./ActionBar";
import ScoreBoard from "./ScoreBoard";
import Link from "next/link";

interface Props {
  state: BlackjackState;
  currentUserId: string;
  code: string;
  isHost: boolean;
  onReset: () => void;
}

export default function BlackjackTable({ state, currentUserId, code, isHost, onReset }: Props) {
  const isMyTurn = state.activePlayerId === currentUserId;
  const myHand = state.playerHands.find((h) => h.playerId === currentUserId);
  const canDouble = !!myHand && myHand.cards.length === 2 && !myHand.isDoubled;

  return (
    <div className="min-h-screen bg-green-950 flex flex-col">
      {/* Header */}
      <div className="bg-green-900 px-6 py-3 flex items-center gap-4">
        <span className="text-white font-bold text-lg">Blackjack</span>
        <span className="text-green-400 text-sm font-mono">Room: {code}</span>
        <span className="ml-auto text-green-300 text-sm">{state.deckRemaining} cards left</span>
        {isHost && (
          <button
            onClick={() => { if (confirm("Reset the game and return everyone to the waiting room?")) onReset(); }}
            className="ml-3 text-green-700 hover:text-red-400 text-lg transition"
            title="Reset game"
          >
            ↺
          </button>
        )}
      </div>

      {/* Table */}
      <div className="flex-1 flex flex-col justify-between p-6 max-w-2xl mx-auto w-full">
        {/* Dealer */}
        <div className="bg-green-900 rounded-2xl p-6">
          <Hand
            label="Dealer"
            cards={state.dealerHand.cards}
            score={state.dealerHand.isRevealed ? state.dealerHand.score : 0}
            isBust={state.dealerHand.isBust}
          />
        </div>

        {/* Phase indicator */}
        <div className="text-center py-2">
          {state.phase === "dealer_turn" && (
            <span className="text-yellow-400 font-semibold animate-pulse">Dealer's turn…</span>
          )}
        </div>

        {/* Players */}
        <div className="flex flex-col gap-4">
          {state.playerHands.map((hand) => (
            <div
              key={hand.playerId}
              className={`bg-green-900 rounded-2xl p-6 transition ${
                state.activePlayerId === hand.playerId ? "ring-2 ring-indigo-400" : ""
              }`}
            >
              <Hand
                label={hand.displayName}
                cards={hand.cards}
                score={hand.score}
                isBust={hand.isBust}
                isStanding={hand.isStanding}
                highlight={state.activePlayerId === hand.playerId}
              />
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-4">
          {state.phase === "round_end" ? (
            <div className="text-center space-y-4">
              <ScoreBoard playerHands={state.playerHands} outcomes={state.outcomes} />
              <Link
                href="/lobby"
                className="inline-block mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl transition"
              >
                Back to Lobby
              </Link>
            </div>
          ) : (
            <ActionBar code={code} isMyTurn={isMyTurn} canDouble={canDouble} phase={state.phase} />
          )}
        </div>
      </div>
    </div>
  );
}
