import { GameModule } from "./types";
import { BlackjackGame } from "./blackjack";
import { BotswanaGame } from "./botswana";

export const GAME_REGISTRY: Record<string, GameModule> = {
  blackjack: BlackjackGame as GameModule,
  botswana: BotswanaGame as GameModule,
};
