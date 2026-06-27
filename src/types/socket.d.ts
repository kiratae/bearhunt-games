import { BlackjackState, RoundResult } from "@/games/blackjack/state";
import { BotswanaState, BotswanaResult, Animal } from "@/games/botswana/state";

export interface RoomInfo {
  id: string;
  code: string;
  gameId: string;
  hostId: string;
  status: "WAITING" | "ACTIVE" | "FINISHED";
}

export interface PlayerInfo {
  userId: string;
  displayName: string;
  seat: number;
}

export interface ServerToClientEvents {
  "room:joined": (data: { room: RoomInfo; players: PlayerInfo[] }) => void;
  "room:updated": (data: { players: PlayerInfo[]; status: RoomInfo["status"] }) => void;
  "room:started": (data: { sessionId: string; gameState: unknown }) => void;
  "room:reset": () => void;
  "room:error": (data: { message: string; code: string }) => void;
  "blackjack:state": (state: BlackjackState) => void;
  "blackjack:round_end": (data: { result: RoundResult; finalState: BlackjackState }) => void;
  "botswana:state": (state: BotswanaState) => void;
  "botswana:round_end": (data: { result: BotswanaResult; finalState: BotswanaState }) => void;
}

export interface ClientToServerEvents {
  "room:join": (data: { code: string }) => void;
  "room:leave": (data: { code: string }) => void;
  "room:start": (data: { code: string; config?: Record<string, unknown> }) => void;
  "room:reset": (data: { code: string }) => void;
  "botswana:next_round": (data: { code: string }) => void;
  "blackjack:hit": (data: { code: string }) => void;
  "blackjack:stand": (data: { code: string }) => void;
  "blackjack:double": (data: { code: string }) => void;
  "botswana:play_card": (data: { code: string; cardIndex: number }) => void;
  "botswana:take_figurine": (data: { code: string; animal: Animal }) => void;
}
