import { BotswanaCard, ANIMAL_EMOJI, ANIMAL_NAME, ANIMAL_COLORS } from "@/games/botswana/state";

interface Props {
  cards: BotswanaCard[];
  isMyTurn: boolean;
  canPlay: boolean; // turnPhase === 'play_card'
  onPlayCard: (index: number) => void;
}

export default function PlayerHand({ cards, isMyTurn, canPlay, onPlayCard }: Props) {
  const clickable = isMyTurn && canPlay;

  if (cards.length === 0) {
    return <p className="text-gray-500 text-sm text-center py-4">No cards in hand</p>;
  }

  return (
    <div className="flex flex-wrap gap-2 md:gap-3 justify-center py-2">
      {cards.map((card, i) => (
        <button
          key={i}
          onClick={() => clickable && onPlayCard(i)}
          disabled={!clickable}
          className={`flex flex-col items-center gap-1 w-16 md:w-20 py-3 md:py-4 rounded-xl border transition-all ${
            clickable
              ? `${ANIMAL_COLORS[card.animal].border} ${ANIMAL_COLORS[card.animal].bgLight} hover:brightness-125 cursor-pointer hover:scale-105 active:scale-95`
              : "border-gray-700 bg-gray-900 cursor-default opacity-70"
          }`}
        >
          <span className="text-2xl md:text-3xl">{ANIMAL_EMOJI[card.animal]}</span>
          <span className="text-xs text-gray-400 hidden sm:block">{ANIMAL_NAME[card.animal]}</span>
          <span className={`text-lg md:text-xl font-bold ${clickable ? ANIMAL_COLORS[card.animal].text : "text-gray-400"}`}>{card.value}</span>
        </button>
      ))}
    </div>
  );
}
