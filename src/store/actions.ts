import { GameState, GamePhase } from '../game/types';

export type GameAction =
  | { type: 'ROLL_DICE'; payload: any }
  | { type: 'MOVE_TOKEN'; payload: { playerId: string; toIndex: number } }
  | { type: 'BUY_PROPERTY'; payload: { playerId: string; tileIndex: number } }
  | { type: 'PAY_RENT'; payload: { fromId: string; toId: string; amount: number } }
  | { type: 'BUILD_HOUSE'; payload: { playerId: string; tileIndex: number } }
  | { type: 'MORTGAGE'; payload: { playerId: string; tileIndex: number } }
  | { type: 'UNMORTGAGE'; payload: { playerId: string; tileIndex: number } }
  | { type: 'START_AUCTION'; payload: { tileIndex: number } }
  | { type: 'PLACE_BID'; payload: { playerId: string; amount: number } }
  | { type: 'PASS_BID'; payload: { playerId: string } }
  | { type: 'END_AUCTION' }
  | { type: 'PROPOSE_TRADE'; payload: any }
  | { type: 'ACCEPT_TRADE'; payload: { tradeId: string } }
  | { type: 'REJECT_TRADE'; payload: { tradeId: string } }
  | { type: 'DRAW_CARD'; payload: { playerId: string; card: any } }
  | { type: 'GO_TO_JAIL'; payload: { playerId: string } }
  | { type: 'PAY_BAIL'; payload: { playerId: string } }
  | { type: 'USE_JAIL_CARD'; payload: { playerId: string } }
  | { type: 'PASS_JAIL_TURN'; payload: { playerId: string } }
  | { type: 'DECLARE_BANKRUPTCY'; payload: { playerId: string } }
  | { type: 'END_TURN' }
  | { type: 'END_GAME'; payload: { winnerId: string } }
  | { type: 'PHASE_CHANGE'; payload: { phase: GamePhase } }
  | { type: 'SYNC_STATE'; payload: GameState }
  | { type: 'LOG'; payload: { playerId: string; message: string } }
  | { type: 'SET_STARTED' }
  ;
