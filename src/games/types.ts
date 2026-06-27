export interface PlayerInfo {
  userId: string;
  displayName: string;
  seat: number;
}

export interface GameAction {
  type: string;
  playerId: string;
  payload?: unknown;
}

export interface GameModule<TState = unknown> {
  id: string;
  createInitialState(players: PlayerInfo[], roomCode: string, config?: Record<string, unknown>): TState;
  applyAction(state: TState, action: GameAction): TState;
}
