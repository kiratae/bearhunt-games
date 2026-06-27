import { Card as CardType } from "@/games/blackjack/state";

const SUIT_SYMBOLS: Record<string, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

const RED_SUITS = new Set(["hearts", "diamonds"]);

interface Props {
  card: CardType;
}

export default function Card({ card }: Props) {
  if (card.faceDown) {
    return (
      <div className="w-14 h-20 rounded-lg bg-indigo-800 border-2 border-indigo-600 flex items-center justify-center shadow-md">
        <span className="text-2xl">🂠</span>
      </div>
    );
  }

  const isRed = RED_SUITS.has(card.suit);
  const suit = SUIT_SYMBOLS[card.suit];

  return (
    <div className="w-14 h-20 rounded-lg bg-white border border-gray-200 flex flex-col items-start justify-between p-1 shadow-md">
      <div className={`text-sm font-bold leading-none ${isRed ? "text-red-600" : "text-gray-900"}`}>
        <div>{card.rank}</div>
        <div>{suit}</div>
      </div>
      <div className={`text-lg leading-none self-end rotate-180 ${isRed ? "text-red-600" : "text-gray-900"}`}>
        {suit}
      </div>
    </div>
  );
}
