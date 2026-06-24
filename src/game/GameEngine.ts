import {
  GameState, GameConfig, PlayerState, TileState, DiceResult,
  LogEntry, AuctionState, TradeOffer, Card, CardEffect,
  PlayerColor, TileConfig, AIDifficulty,
} from './types';
import { BOARD_TILES, BOARD_SIZE } from './Board';
import { rollDice } from './Dice';
import { ALL_CARDS } from './Cards';

const DEFAULT_CONFIG: GameConfig = {
  playerCount: 4,
  startingMoney: 15000,
  startBonus: 2000,
  jailBail: 500,
  maxJailTurns: 3,
  maxHouses: 4,
};

const AI_NAMES = ['小财神', '铁算盘', '钱多多', '金手指', '房老板'];
const PLAYER_COLORS: PlayerColor[] = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];

let nextPlayerId = 0;
function generateId(): string {
  return `player_${++nextPlayerId}`;
}

export class GameEngine {
  state: GameState;
  private config: GameConfig;
  private chanceDeck: Card[];
  private communityDeck: Card[];
  private listeners: Set<(state: GameState) => void> = new Set();

  constructor(config?: Partial<GameConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };

    const players: PlayerState[] = [];
    // Human player
    players.push(this.createPlayer('你', 'red', false));
    // AI players
    for (let i = 1; i < this.config.playerCount; i++) {
      const aiName = AI_NAMES[i - 1] || `AI${i}`;
      players.push(this.createPlayer(aiName, PLAYER_COLORS[i], true, 'normal'));
    }

    const board: TileState[] = BOARD_TILES.map((_, i) => ({
      index: i,
      owner: null,
      houses: 0,
      mortgaged: false,
    }));

    this.chanceDeck = this.shuffle(ALL_CARDS.filter(c => c.type === 'chance'));
    this.communityDeck = this.shuffle(ALL_CARDS.filter(c => c.type === 'community'));

    this.state = {
      phase: 'waiting',
      players,
      currentPlayerIndex: 0,
      board,
      diceResult: null,
      doubleCount: 0,
      turnNumber: 0,
      gameLog: [],
      auction: null,
      tradeOffer: null,
      winner: null,
    };
  }

  private createPlayer(name: string, color: PlayerColor, isAI: boolean, difficulty?: AIDifficulty): PlayerState {
    return {
      id: generateId(),
      name,
      color,
      money: this.config.startingMoney,
      position: 0,
      properties: [],
      inJail: false,
      jailTurns: 0,
      jailCards: 0,
      bankrupt: false,
      isAI,
      aiDifficulty: difficulty,
    };
  }

  private shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ============================================================
  // 状态监听
  // ============================================================
  subscribe(fn: (state: GameState) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify(): void {
    const snapshot = { ...this.state, players: [...this.state.players], board: [...this.state.board] };
    this.listeners.forEach(fn => fn(snapshot));
  }

  private log(playerId: string, message: string): void {
    this.state.gameLog.push({
      turn: this.state.turnNumber,
      playerId,
      message,
      timestamp: Date.now(),
    });
  }

  // ============================================================
  // 辅助方法
  // ============================================================
  get currentPlayer(): PlayerState {
    return this.state.players[this.state.currentPlayerIndex];
  }

  getPlayer(id: string): PlayerState | undefined {
    return this.state.players.find(p => p.id === id);
  }

  getTileConfig(index: number): TileConfig {
    return BOARD_TILES[index];
  }

  getTileState(index: number): TileState {
    return this.state.board[index];
  }

  getNextPlayerIndex(): number {
    let next = (this.state.currentPlayerIndex + 1) % this.state.players.length;
    // 跳过已破产的玩家
    while (this.state.players[next].bankrupt) {
      next = (next + 1) % this.state.players.length;
    }
    return next;
  }

  // ============================================================
  // 掷骰子
  // ============================================================
  rollDice(): DiceResult {
    const player = this.currentPlayer;
    const result = rollDice();

    this.state.diceResult = result;
    this.log(player.id, `${player.name} 掷出 ${result.dice1} + ${result.dice2} = ${result.total}`);

    // -------- 狱中处理 --------
    if (player.inJail) {
      if (result.isDouble) {
        // 掷出双数，越狱成功，继续移动
        this.log(player.id, `${player.name} 掷出双数，成功越狱！`);
        player.inJail = false;
        player.jailTurns = 0;
        // 继续到下面的移动逻辑
      } else {
        // 没掷出双数，留在监狱
        player.jailTurns++;
        if (player.jailTurns >= this.config.maxJailTurns) {
          // 三轮未出，强制缴保释金出狱，然后移动
          this.log(player.id, `${player.name} 三次未掷出双数，支付 ¥${this.config.jailBail} 保释金`);
          player.money -= this.config.jailBail;
          player.inJail = false;
          player.jailTurns = 0;
          // 继续到下面的移动逻辑
        } else {
          // 留在监狱，回合直接结束
          this.log(player.id, `${player.name} 未能越狱 (第 ${player.jailTurns} 次)`);
          this.endTurn();
          this.notify();
          return result;
        }
      }
    }

    // -------- 双数计数 --------
    if (result.isDouble) {
      this.state.doubleCount++;
      if (this.state.doubleCount >= 3) {
        this.log(player.id, `${player.name} 连续三次双数，直接入狱！`);
        this.goToJail(player.id);
        this.endTurn();
        this.notify();
        return result;
      }
      this.log(player.id, `${player.name} 掷出双数！再来一次 (${this.state.doubleCount}/3)`);
    } else {
      this.state.doubleCount = 0;
    }

    // -------- 移动棋子 --------
    this.moveToken(player.id, result.total);

    // -------- 落点事件处理 --------
    this.handleLanding(player.id);

    // -------- 进入可操作阶段 --------
    // 拍卖的 phase 由 startAuction 设置，其他情况都进入 acting
    if (this.state.phase !== 'auction') {
      this.state.phase = 'acting';
    }

    this.notify();
    return result;
  }

  // ============================================================
  // 移动
  // ============================================================
  moveToken(playerId: string, steps: number): number {
    const player = this.getPlayer(playerId)!;
    const oldPos = player.position;
    const newPos = (oldPos + steps) % BOARD_SIZE;

    // 检查是否经过起点
    if (newPos < oldPos && steps > 0) {
      const bonus = this.config.startBonus;
      player.money += bonus;
      this.log(playerId, `${player.name} 经过起点，获得 ¥${bonus}`);
    }

    player.position = newPos;
    this.log(playerId, `${player.name} 移动到 ${BOARD_TILES[newPos].nameCN} (${newPos})`);

    this.notify();
    return newPos;
  }

  // ============================================================
  // 落点事件处理
  // ============================================================
  handleLanding(playerId: string): { canBuy: boolean; canBuild: boolean; tileIndex: number } {
    const player = this.getPlayer(playerId)!;
    const tileIndex = player.position;
    const tileConfig = BOARD_TILES[tileIndex];
    const tileState = this.state.board[tileIndex];
    const result = { canBuy: false, canBuild: false, tileIndex };

    switch (tileConfig.type) {
      case 'property':
      case 'railroad':
      case 'utility':
        if (!tileState.owner) {
          result.canBuy = player.money >= (tileConfig.price || 0);
        } else if (tileState.owner !== playerId && !tileState.mortgaged) {
          this.payRent(playerId, tileState.owner, tileIndex);
        } else if (tileState.owner === playerId) {
          result.canBuild = this.canBuildOnTile(playerId, tileIndex);
        }
        break;

      case 'tax':
        if (tileConfig.taxAmount) {
          player.money -= tileConfig.taxAmount;
          this.log(playerId, `${player.name} 缴纳 ¥${tileConfig.taxAmount} 税金`);
        }
        break;

      case 'chance':
        this.drawCard(playerId, 'chance');
        break;

      case 'community':
        this.drawCard(playerId, 'community');
        break;

      case 'go-to-jail':
        this.goToJail(playerId);
        break;

      case 'start':
      case 'free-parking':
      case 'jail':
        break;
    }

    this.notify();
    return result;
  }

  // ============================================================
  // 购买
  // ============================================================
  buyProperty(playerId: string, tileIndex: number): boolean {
    const player = this.getPlayer(playerId)!;
    const tileConfig = BOARD_TILES[tileIndex];
    const tileState = this.state.board[tileIndex];

    if (tileState.owner || !tileConfig.price) return false;
    if (player.money < tileConfig.price) return false;

    player.money -= tileConfig.price;
    tileState.owner = playerId;
    player.properties.push(tileIndex);

    this.log(playerId, `${player.name} 购买了 ${tileConfig.nameCN}，花费 ¥${tileConfig.price}`);
    this.notify();
    return true;
  }

  // ============================================================
  // 租金
  // ============================================================
  private payRent(payerId: string, ownerId: string, tileIndex: number): void {
    const payer = this.getPlayer(payerId)!;
    const owner = this.getPlayer(ownerId)!;
    const tileConfig = BOARD_TILES[tileIndex];
    const tileState = this.state.board[tileIndex];
    const diceResult = this.state.diceResult;
    let rent = 0;

    if (tileConfig.type === 'railroad') {
      const railwayCount = this.state.board.filter(
        (t, i) => BOARD_TILES[i].type === 'railroad' && t.owner === ownerId
      ).length;
      rent = (tileConfig.rent || [250, 500, 750, 1000])[railwayCount - 1] || 250;
      this.log(payerId, `${payer.name} 支付铁路租金 ¥${rent} 给 ${owner.name}`);
    } else if (tileConfig.type === 'utility') {
      const utilityCount = this.state.board.filter(
        (t, i) => BOARD_TILES[i].type === 'utility' && t.owner === ownerId
      ).length;
      const multiplier = utilityCount === 2 ? 10 : 4;
      rent = (diceResult?.total || 7) * multiplier;
      this.log(payerId, `${payer.name} 支付公用设施费 ¥${rent} (掷出${diceResult?.total || '?'}×${multiplier}) 给 ${owner.name}`);
    } else if (tileConfig.type === 'property') {
      rent = (tileConfig.rent || [0])[tileState.houses] || 0;
      this.log(payerId, `${payer.name} 支付租金 ¥${rent} 给 ${owner.name} (${tileConfig.nameCN})`);
    }

    // 扣除付款方
    payer.money -= rent;
    // 加点收款方
    owner.money += rent;

    // 检查破产
    if (payer.money < 0) {
      this.declareBankruptcy(payerId);
    }
  }

  // ============================================================
  // 建造
  // ============================================================
  canBuildOnTile(playerId: string, tileIndex: number): boolean {
    const tileConfig = BOARD_TILES[tileIndex];
    const tileState = this.state.board[tileIndex];
    if (tileConfig.type !== 'property') return false;
    if (tileState.owner !== playerId) return false;
    if (tileState.houses >= this.config.maxHouses + 1) return false; // +1 for hotel

    const player = this.getPlayer(playerId)!;
    if (!tileConfig.houseCost || player.money < tileConfig.houseCost) return false;

    // 同组所有地产都必须拥有且不能抵押
    const group = tileConfig.group!;
    const groupTiles = BOARD_TILES
      .map((t, i) => ({ config: t, state: this.state.board[i] }))
      .filter(({ config }) => config.group === group);

    if (!groupTiles.every(({ state }) => state.owner === playerId)) return false;
    if (groupTiles.some(({ state }) => state.mortgaged)) return false;

    // 均匀建造
    const minHouses = Math.min(...groupTiles.map(({ state }) => state.houses));
    if (tileState.houses > minHouses) return false;

    return true;
  }

  buildHouse(playerId: string, tileIndex: number): boolean {
    if (!this.canBuildOnTile(playerId, tileIndex)) return false;

    const player = this.getPlayer(playerId)!;
    const tileConfig = BOARD_TILES[tileIndex];
    const tileState = this.state.board[tileIndex];

    player.money -= tileConfig.houseCost!;
    tileState.houses++;
    const level = tileState.houses;

    if (level <= this.config.maxHouses) {
      this.log(playerId, `${player.name} 在 ${tileConfig.nameCN} 建造了第 ${level} 栋房屋，花费 ¥${tileConfig.houseCost}`);
    } else {
      this.log(playerId, `${player.name} 在 ${tileConfig.nameCN} 建造了酒店，花费 ¥${tileConfig.houseCost}`);
    }

    this.notify();
    return true;
  }

  // ============================================================
  // 抵押
  // ============================================================
  mortgage(playerId: string, tileIndex: number): boolean {
    const tileState = this.state.board[tileIndex];
    const tileConfig = BOARD_TILES[tileIndex];
    const player = this.getPlayer(playerId)!;

    if (tileState.owner !== playerId) return false;
    if (tileState.mortgaged) return false;
    if (tileState.houses > 0) return false; // 必须先卖房

    tileState.mortgaged = true;
    const value = tileConfig.mortgageValue || 0;
    player.money += value;

    this.log(playerId, `${player.name} 抵押了 ${tileConfig.nameCN}，获得 ¥${value}`);
    this.notify();
    return true;
  }

  unmortgage(playerId: string, tileIndex: number): boolean {
    const tileState = this.state.board[tileIndex];
    const player = this.getPlayer(playerId)!;

    if (tileState.owner !== playerId) return false;
    if (!tileState.mortgaged) return false;

    const value = BOARD_TILES[tileIndex].mortgageValue || 0;
    const cost = Math.floor(value * 1.1);

    if (player.money < cost) return false;

    tileState.mortgaged = false;
    player.money -= cost;

    this.log(playerId, `${player.name} 赎回 ${BOARD_TILES[tileIndex].nameCN}，花费 ¥${cost}`);
    this.notify();
    return true;
  }

  // ============================================================
  // 交易
  // ============================================================
  proposeTrade(fromId: string, toId: string,
    money: { from: number; to: number },
    properties: { from: number[]; to: number[] }
  ): TradeOffer {
    const trade: TradeOffer = {
      id: `trade_${Date.now()}`,
      fromId,
      toId,
      money,
      properties,
      status: 'pending',
    };
    this.state.tradeOffer = trade;
    this.log(fromId, `${this.getPlayer(fromId)!.name} 向 ${this.getPlayer(toId)!.name} 发起交易`);
    this.notify();
    return trade;
  }

  acceptTrade(tradeId: string): void {
    if (!this.state.tradeOffer || this.state.tradeOffer.id !== tradeId) return;
    const t = this.state.tradeOffer;
    t.status = 'accepted';

    const fromPlayer = this.getPlayer(t.fromId)!;
    const toPlayer = this.getPlayer(t.toId)!;

    // 金钱转移
    fromPlayer.money -= t.money.from;
    toPlayer.money += t.money.from;
    toPlayer.money -= t.money.to;
    fromPlayer.money += t.money.to;

    // 地产转移
    for (const idx of t.properties.from) {
      this.state.board[idx].owner = t.toId;
      fromPlayer.properties = fromPlayer.properties.filter(p => p !== idx);
      toPlayer.properties.push(idx);
    }
    for (const idx of t.properties.to) {
      this.state.board[idx].owner = t.fromId;
      toPlayer.properties = toPlayer.properties.filter(p => p !== idx);
      fromPlayer.properties.push(idx);
    }

    this.log(t.fromId, '交易成功！');
    this.state.tradeOffer = null;
    this.notify();
  }

  rejectTrade(tradeId: string): void {
    if (!this.state.tradeOffer || this.state.tradeOffer.id !== tradeId) return;
    this.state.tradeOffer.status = 'rejected';
    this.log(this.state.tradeOffer.fromId, '交易被拒绝');
    this.state.tradeOffer = null;
    this.notify();
  }

  // ============================================================
  // 拍卖
  // ============================================================
  startAuction(tileIndex: number): void {
    const tileConfig = BOARD_TILES[tileIndex];
    this.state.auction = {
      tileIndex,
      currentBid: Math.floor((tileConfig.price || 1000) * 0.5),
      currentBidder: null,
      participants: this.state.players.filter(p => !p.bankrupt).map(p => p.id),
      passedPlayers: [],
      round: 1,
    };
    this.state.phase = 'auction';
    this.log('system', `拍卖开始：${tileConfig.nameCN}，起拍价 ¥${this.state.auction.currentBid}`);
    this.notify();
  }

  placeBid(playerId: string, amount: number): boolean {
    if (!this.state.auction) return false;
    if (amount <= this.state.auction.currentBid) return false;

    const player = this.getPlayer(playerId)!;
    if (player.money < amount) return false;

    this.state.auction.currentBid = amount;
    this.state.auction.currentBidder = playerId;
    this.state.auction.passedPlayers = [];
    this.log(playerId, `${player.name} 出价 ¥${amount}`);
    this.notify();
    return true;
  }

  passBid(playerId: string): void {
    if (!this.state.auction) return;
    this.state.auction.passedPlayers.push(playerId);
    const remainingPlayers = this.state.auction.participants.filter(
      p => p !== playerId && !this.state.auction!.passedPlayers.includes(p)
    );

    if (remainingPlayers.length <= 0) {
      this.endAuction();
    }
    this.notify();
  }

  endAuction(): void {
    if (!this.state.auction) return;
    const auction = this.state.auction;
    const tileIndex = auction.tileIndex;

    if (auction.currentBidder) {
      const player = this.getPlayer(auction.currentBidder)!;
      player.money -= auction.currentBid;
      this.state.board[tileIndex].owner = auction.currentBidder;
      player.properties.push(tileIndex);

      this.log(auction.currentBidder,
        `${player.name} 以 ¥${auction.currentBid} 竞得 ${BOARD_TILES[tileIndex].nameCN}`);
    } else {
      this.log('system', `${BOARD_TILES[tileIndex].nameCN} 流拍`);
    }

    this.state.auction = null;
    this.state.phase = 'acting';
    this.notify();
  }

  // ============================================================
  // 卡牌
  // ============================================================
  drawCard(playerId: string, type: 'chance' | 'community'): Card | null {
    const deck = type === 'chance' ? this.chanceDeck : this.communityDeck;
    if (deck.length === 0) {
      // 洗牌
      const allCards = ALL_CARDS.filter(c => c.type === type);
      if (type === 'chance') this.chanceDeck = this.shuffle(allCards);
      else this.communityDeck = this.shuffle(allCards);
    }

    const card = deck.pop();
    if (!card) return null;

    const player = this.getPlayer(playerId)!;
    this.log(playerId, `${player.name} 抽到：${card.title}`);

    this.applyCardEffect(playerId, card.effect);
    this.notify();
    return card;
  }

  private applyCardEffect(playerId: string, effect: CardEffect): void {
    const player = this.getPlayer(playerId)!;
    switch (effect.kind) {
      case 'money':
        player.money += effect.amount;
        this.log(playerId, `${effect.amount > 0 ? '+' : ''}${effect.amount}`);
        break;

      case 'move': {
        const oldPos = player.position;
        if (effect.collectStart && effect.tileIndex < oldPos) {
          player.money += this.config.startBonus;
          this.log(playerId, `经过起点，获得 ¥${this.config.startBonus}`);
        }
        player.position = effect.tileIndex;
        this.log(playerId, `移动到 ${BOARD_TILES[effect.tileIndex].nameCN}`);
        // 触发落地事件
        this.handleLanding(playerId);
        break;
      }

      case 'move-relative':
        player.position = (player.position + effect.steps + BOARD_SIZE) % BOARD_SIZE;
        this.log(playerId, `移动 ${effect.steps} 步到 ${BOARD_TILES[player.position].nameCN}`);
        this.handleLanding(playerId);
        break;

      case 'jail':
        this.goToJail(playerId);
        break;

      case 'jail-card':
        player.jailCards++;
        this.log(playerId, `${player.name} 获得一张出狱免费卡`);
        break;

      case 'repairs': {
        let total = 0;
        for (const idx of player.properties) {
          const ts = this.state.board[idx];
          if (ts.houses > 0 && ts.houses <= this.config.maxHouses) {
            total += ts.houses * effect.perHouse;
          } else if (ts.houses > this.config.maxHouses) {
            total += effect.perHotel;
          }
        }
        player.money -= total;
        this.log(playerId, `${player.name} 支付维修费 ¥${total}`);
        break;
      }

      case 'collect-each-player':
        for (const p of this.state.players) {
          if (p.id !== playerId && !p.bankrupt) {
            p.money -= effect.amount;
            player.money += effect.amount;
          }
        }
        this.log(playerId, `${player.name} 从每位玩家收取 ¥${effect.amount}`);
        break;
    }
  }

  // ============================================================
  // 监狱
  // ============================================================
  goToJail(playerId: string): void {
    const player = this.getPlayer(playerId)!;
    player.inJail = true;
    player.position = 10; // 监狱格
    player.jailTurns = 0;
    this.log(playerId, `${player.name} 入狱！`);
  }

  payBail(playerId: string): boolean {
    const player = this.getPlayer(playerId)!;
    if (!player.inJail) return false;
    if (player.money < this.config.jailBail) return false;

    player.money -= this.config.jailBail;
    player.inJail = false;
    player.jailTurns = 0;
    this.log(playerId, `${player.name} 支付 ¥${this.config.jailBail} 保释金出狱`);
    this.notify();
    return true;
  }

  useJailCard(playerId: string): boolean {
    const player = this.getPlayer(playerId)!;
    if (!player.inJail || player.jailCards <= 0) return false;

    player.jailCards--;
    player.inJail = false;
    player.jailTurns = 0;
    this.log(playerId, `${player.name} 使用出狱卡出狱`);
    this.notify();
    return true;
  }

  // ============================================================
  // 破产
  // ============================================================
  declareBankruptcy(playerId: string): void {
    const player = this.getPlayer(playerId)!;
    player.bankrupt = true;

    // 归还所有地产
    for (const idx of player.properties) {
      this.state.board[idx].owner = null;
      this.state.board[idx].houses = 0;
      this.state.board[idx].mortgaged = false;
    }
    player.properties = [];

    this.log(playerId, `${player.name} 破产！`);

    // 检查游戏是否结束
    const alive = this.state.players.filter(p => !p.bankrupt);
    if (alive.length <= 1) {
      this.state.winner = alive[0]?.id || null;
      this.state.phase = 'ended';
      if (alive[0]) {
        this.log(alive[0].id, `${alive[0].name} 获胜！`);
      }
    }

    this.notify();
  }

  // ============================================================
  // 回合结束
  // ============================================================
  endTurn(): void {
    // 检查是否需要额外掷骰子（双数奖励）
    const wasDouble = this.state.diceResult?.isDouble === true && this.state.doubleCount < 3;

    this.state.diceResult = null;

    if (wasDouble) {
      // 双数奖励：同一玩家再掷一次，不轮换到下一位
      this.state.phase = 'waiting';
      this.log('system', `${this.currentPlayer.name} 掷出双数，再掷一次！`);
    } else {
      // 正常轮换
      this.state.doubleCount = 0;
      this.state.turnNumber++;

      const next = this.getNextPlayerIndex();
      this.state.currentPlayerIndex = next;
      this.state.phase = 'waiting';

      this.log('system', `--- 轮到 ${this.state.players[next].name} ---`);
    }

    this.notify();
  }

  shouldExtraRoll(): boolean {
    return this.state.diceResult?.isDouble === true && this.state.doubleCount < 3;
  }

  // ============================================================
  // AI 决策
  // ============================================================
  aiAct(): void {
    const player = this.currentPlayer;
    if (!player.isAI || player.bankrupt) return;

    // 延迟模拟 AI 思考
    setTimeout(() => {
      this.aiDecision(player.id);
    }, 800 + Math.random() * 1200);
  }

  private aiDecision(playerId: string): void {
    const player = this.getPlayer(playerId)!;
    if (!player || player.bankrupt) return;

    const diff = player.aiDifficulty || 'normal';

    if (player.inJail) {
      // AI 出狱策略
      if (player.jailCards > 0) {
        this.useJailCard(playerId);
      } else if (player.money >= this.config.jailBail + 2000) {
        this.payBail(playerId);
      }
      // 否则尝试掷骰子
      this.rollDice();
      this.notify();
      return;
    }

    if (this.state.phase === 'waiting') {
      this.rollDice();
      this.notify();
      return;
    }

    if (this.state.phase === 'acting') {
      const tileIndex = player.position;
      const tileState = this.getTileState(tileIndex);
      const tileConfig = this.getTileConfig(tileIndex);

      // 购买策略
      if (!tileState.owner && tileConfig.price && player.money >= tileConfig.price) {
        if (diff === 'hard' || (diff === 'normal' && player.money >= tileConfig.price + 2000) || Math.random() < 0.7) {
          this.buyProperty(playerId, tileIndex);
        } else {
          this.endTurn();
        }
        this.notify();
        return;
      }

      // 建造策略
      if (diff !== 'easy') {
        for (const idx of player.properties) {
          if (this.canBuildOnTile(playerId, idx)) {
            const buildChance = diff === 'hard' ? 0.9 : 0.5;
            if (Math.random() < buildChance) {
              this.buildHouse(playerId, idx);
              this.notify();
              return;
            }
          }
        }
      }

      // 抵押策略（仅在缺钱时）
      if (player.money < 500) {
        for (const idx of player.properties) {
          const ts = this.getTileState(idx);
          if (!ts.mortgaged && ts.houses === 0) {
            this.mortgage(playerId, idx);
            break;
          }
        }
      }

      this.endTurn();
      this.notify();
    }
  }
}
