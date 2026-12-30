import { MAX_RECONNECT_ATTEMPTS } from '../domain/presence.policy';
import type { ConnectionState, PresenceSnapshot } from '../domain/presence.types';

export interface PresenceRoomState {
  connection: ConnectionState;
  snapshot: PresenceSnapshot | null;
  reconnectAttempts: number;
}

export type PresenceRoomAction =
  | { type: 'START_ROOM' }
  | { type: 'CONNECT' }
  | { type: 'TRANSPORT_OPEN' }
  | { type: 'TRANSPORT_CLOSE' }
  | { type: 'DEGRADE' }
  | { type: 'CLOSE' }
  | { type: 'UPDATE_SNAPSHOT'; payload: PresenceSnapshot }
  // 가시성 관련 액션: attempts 카운터에 영향 없음
  | { type: 'VISIBILITY_PAUSE' }     // hidden 30초 → 재연결 없이 대기
  | { type: 'VISIBILITY_RECONNECT' }; // visible 복귀 → attempts 0 리셋 + 즉시 연결

export const initialState: PresenceRoomState = {
  connection: 'idle',
  snapshot: null,
  reconnectAttempts: 0,
};

export function presenceRoomReducer(
  state: PresenceRoomState,
  action: PresenceRoomAction,
): PresenceRoomState {
  switch (action.type) {
    case 'START_ROOM':
      return { ...initialState, connection: 'connecting' };
    case 'CONNECT':
      if (state.connection === 'closed' || state.connection === 'degraded') return state;
      return { ...state, connection: 'connecting' };

    case 'TRANSPORT_OPEN':
      return { ...state, connection: 'open', reconnectAttempts: 0 };

    case 'TRANSPORT_CLOSE': {
      if (state.connection === 'closed' || state.connection === 'degraded') return state;
      const attempts = state.reconnectAttempts + 1;
      if (attempts >= MAX_RECONNECT_ATTEMPTS) {
        return { ...state, connection: 'degraded', reconnectAttempts: attempts };
      }
      return { ...state, connection: 'reconnecting', reconnectAttempts: attempts };
    }

    case 'DEGRADE':
      return { ...state, connection: 'degraded' };

    case 'CLOSE':
      return { ...state, connection: 'closed' };

    case 'UPDATE_SNAPSHOT':
      return { ...state, snapshot: action.payload };

    case 'VISIBILITY_PAUSE':
      // attempts 증가 없이 reconnecting 상태로 전이 (5회 규칙 영향 없음)
      if (state.connection === 'closed' || state.connection === 'degraded') return state;
      return { ...state, connection: 'reconnecting' };

    case 'VISIBILITY_RECONNECT':
      // visible 복귀: attempts 0 리셋 + connecting 전이
      if (state.connection !== 'reconnecting') return state;
      return { ...state, connection: 'connecting', reconnectAttempts: 0 };

    default:
      return state;
  }
}
