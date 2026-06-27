export interface RoomServerPlayer {
  userId: string;
  displayName: string;
  seat: number;
  socketId: string;
}

export interface RoomServerState {
  roomId: string;
  code: string;
  gameId: string;
  hostId: string;
  status: "WAITING" | "ACTIVE" | "FINISHED";
  players: RoomServerPlayer[];
  gameState: unknown;
  sessionId: string | null;
}

const rooms = new Map<string, RoomServerState>();

export const roomStore = {
  get(code: string): RoomServerState | undefined {
    return rooms.get(code);
  },
  set(code: string, state: RoomServerState): void {
    rooms.set(code, state);
  },
  delete(code: string): void {
    rooms.delete(code);
  },
  removePlayer(code: string, userId: string): void {
    const room = rooms.get(code);
    if (!room) return;
    room.players = room.players.filter((p) => p.userId !== userId);
    // Keep ACTIVE rooms in memory even with no connected players so reconnects work
    if (room.players.length === 0 && room.status !== "ACTIVE") rooms.delete(code);
  },
  findCodeBySocketId(socketId: string): string | undefined {
    for (const [code, room] of rooms) {
      if (room.players.some((p) => p.socketId === socketId)) return code;
    }
    return undefined;
  },
};
