import { DiceResult } from './types';

export function rollDice(): DiceResult {
  const dice1 = Math.floor(Math.random() * 6) + 1;
  const dice2 = Math.floor(Math.random() * 6) + 1;

  return {
    dice1,
    dice2,
    isDouble: dice1 === dice2,
    total: dice1 + dice2,
  };
}

export function rollSingle(): number {
  return Math.floor(Math.random() * 6) + 1;
}
