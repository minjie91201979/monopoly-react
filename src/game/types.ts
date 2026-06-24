// ============================================================
// 大富翁游戏 - 核心类型定义
// ============================================================

export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange';
export type TileType = 'property' | 'railroad' | 'utility' | 'chance' | 'community' | 'tax' | 'jail' | 'go-to-jail' | 'free-parking' | 'start';
export type PropertyGroup = 'brown' | 'lightblue' | 'pink' | 'orange' | 'red' | 'yellow' | 'green' | 'darkblue';
export type GamePhase = 'waiting' | 'rolling' | 'moving' | 'acting' | 'auction' | 'trade' | 'ended';
export type AIDifficulty = 'easy' | 'normal' | 'hard';
export type CardType = 'chance' | 'community';

// ============================================================
// 棋盘配置
// ============================================================

export interface TileConfig {
  index: number;
  type: TileType;
  name: string;
  nameCN: string;
  group?: PropertyGroup;
  price?: number;
  rent?: number[];
  houseCost?: number;
  mortgageValue?: number;
  taxAmount?: number;
}

// ============================================================
// 游戏状态
// ============================================================

export interface PlayerState {
  id: string;
  name: string;
  color: PlayerColor;
  money: number;
  position: number;
  properties: number[];
  inJail: boolean;
  jailTurns: number;
  jailCards: number;
  bankrupt: boolean;
  isAI: boolean;
  aiDifficulty?: AIDifficulty;
}

export interface TileState {
  index: number;
  owner: string | null;
  houses: number;
  mortgaged: boolean;
}

export interface DiceResult {
  dice1: number;
  dice2: number;
  isDouble: boolean;
  total: number;
}

export interface GameState {
  phase: GamePhase;
  players: PlayerState[];
  currentPlayerIndex: number;
  board: TileState[];
  diceResult: DiceResult | null;
  doubleCount: number;
  turnNumber: number;
  gameLog: LogEntry[];
  auction: AuctionState | null;
  tradeOffer: TradeOffer | null;
  winner: string | null;
}

export interface LogEntry {
  turn: number;
  playerId: string;
  message: string;
  timestamp: number;
}

export interface AuctionState {
  tileIndex: number;
  currentBid: number;
  currentBidder: string | null;
  participants: string[];
  passedPlayers: string[];
  round: number;
}

export interface TradeOffer {
  id: string;
  fromId: string;
  toId: string;
  money: { from: number; to: number };
  properties: { from: number[]; to: number[] };
  status: 'pending' | 'accepted' | 'rejected' | 'countered';
}

// ============================================================
// 卡牌
// ============================================================

export interface Card {
  id: number;
  type: CardType;
  title: string;
  description: string;
  effect: CardEffect;
}

export type CardEffect =
  | { kind: 'money'; amount: number }
  | { kind: 'move'; tileIndex: number; collectStart: boolean }
  | { kind: 'move-relative'; steps: number }
  | { kind: 'jail' }
  | { kind: 'jail-card' }
  | { kind: 'repairs'; perHouse: number; perHotel: number }
  | { kind: 'collect-each-player'; amount: number };

// ============================================================
// 游戏配置
// ============================================================

export interface GameConfig {
  playerCount: number;
  startingMoney: number;
  startBonus: number;
  jailBail: number;
  maxJailTurns: number;
  maxHouses: number;
}
