import React, { useMemo } from 'react';
import { useGame } from '../../store/GameContext';
import { BOARD_TILES } from '../../game/Board';

export default function ActionButtons() {
  const { state, engine } = useGame();
  const player = engine.currentPlayer;
  const tileIndex = player.position;
  const tileState = engine.getTileState(tileIndex);
  const tileConfig = engine.getTileConfig(tileIndex);

  const actions = useMemo(() => {
    const list: { label: string; action: () => void; disabled: boolean; highlight: boolean }[] = [];

    // Buy property
    const canBuy = !tileState.owner && !!tileConfig.price && player.money >= tileConfig.price;
    if (canBuy) {
      list.push({
        label: `购买 ${tileConfig.nameCN} (¥${tileConfig.price})`,
        action: () => engine.buyProperty(player.id, tileIndex),
        disabled: state.phase !== 'acting',
        highlight: true,
      });
    }

    // Build house
    const canBuild = engine.canBuildOnTile(player.id, tileIndex);
    if (canBuild) {
      list.push({
        label: `建造 (¥${tileConfig.houseCost})`,
        action: () => engine.buildHouse(player.id, tileIndex),
        disabled: state.phase !== 'acting',
        highlight: true,
      });
    }

    // Mortgage / unmortgage
    if (tileState.owner === player.id) {
      if (!tileState.mortgaged && tileState.houses === 0) {
        list.push({
          label: `抵押 (获¥${tileConfig.mortgageValue})`,
          action: () => engine.mortgage(player.id, tileIndex),
          disabled: state.phase !== 'acting',
          highlight: false,
        });
      } else if (tileState.mortgaged) {
        list.push({
          label: `赎回 (¥${Math.floor((tileConfig.mortgageValue || 0) * 1.1)})`,
          action: () => engine.unmortgage(player.id, tileIndex),
          disabled: state.phase !== 'acting' || player.money < Math.floor((tileConfig.mortgageValue || 0) * 1.1),
          highlight: false,
        });
      }
    }

    // Jail bail
    if (player.inJail) {
      list.push({
        label: `支付保释金 ¥500`,
        action: () => engine.payBail(player.id),
        disabled: player.money < 500,
        highlight: false,
      });
      if (player.jailCards > 0) {
        list.push({
          label: '使用出狱卡',
          action: () => engine.useJailCard(player.id),
          disabled: false,
          highlight: false,
        });
      }
    }

    // End turn
    if (state.phase === 'acting') {
      const extraRoll = !!(state.diceResult?.isDouble && state.doubleCount < 3);
      list.push({
        label: extraRoll ? '再来一次 🎲 (双数)' : '结束回合',
        action: () => engine.endTurn(),
        disabled: false,
        highlight: extraRoll,
      });
    }

    return list;
  }, [state.phase, state.diceResult, state.doubleCount, tileState, player, engine, tileConfig, tileIndex]);

  if (actions.length === 0) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 20, right: 20, zIndex: 10,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      {actions.map((a, i) => (
        <button
          key={i}
          onClick={a.action}
          disabled={a.disabled}
          style={{
            padding: '10px 20px',
            borderRadius: 10,
            border: 'none',
            background: a.highlight
              ? a.disabled ? '#555' : 'linear-gradient(135deg, #7C3AED, #A855F7)'
              : a.disabled ? '#333' : '#444',
            color: '#fff',
            fontSize: 14,
            fontWeight: 500,
            cursor: a.disabled ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            minWidth: 200,
            textAlign: 'left',
          }}
        >
          {a.label}
        </button>
      ))}
    </div>
  );
}
