import { Card as CardType } from "@/games/blackjack/state";
import Card from "./Card";

interface Props {
  cards: CardType[];
  label: string;
  score: number;
  isBust?: boolean;
  isStanding?: boolean;
  highlight?: boolean;
}

export default function Hand({ cards, label, score, isBust, isStanding, highlight }: Props) {
  return (
    <div className={`flex flex-col gap-2 ${highlight ? "opacity-100" : "opacity-70"}`}>
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400 font-medium">{label}</span>
        {isBust && <span className="text-xs text-red-400 font-bold">BUST</span>}
        {isStanding && !isBust && <span className="text-xs text-yellow-400 font-bold">STAND</span>}
        <span className={`ml-auto text-sm font-bold ${isBust ? "text-red-400" : "text-white"}`}>
          {score > 0 ? score : "?"}
        </span>
      </div>
      <div className="flex gap-1 flex-wrap">
        {cards.map((card, i) => (
          <Card key={i} card={card} />
        ))}
      </div>
    </div>
  );
}
