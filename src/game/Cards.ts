import { Card } from './types';

export const CHANCE_CARDS: Card[] = [
  { id: 1,  type: 'chance', title: '前进到起点',          description: '直接移动到起点，领取 ¥2,000',  effect: { kind: 'move', tileIndex: 0, collectStart: false } },
  { id: 2,  type: 'chance', title: '银行分红',            description: '获得 ¥1,500',                  effect: { kind: 'money', amount: 1500 } },
  { id: 3,  type: 'chance', title: '医疗费用',            description: '支付 ¥500 医疗费',             effect: { kind: 'money', amount: -500 } },
  { id: 4,  type: 'chance', title: '前进到伊利诺伊大道',   description: '移动到伊利诺伊大道（第24格）',   effect: { kind: 'move', tileIndex: 24, collectStart: true } },
  { id: 5,  type: 'chance', title: '入狱',                description: '直接入狱，不经过起点',          effect: { kind: 'jail' } },
  { id: 6,  type: 'chance', title: '生日快乐',            description: '每位玩家给你 ¥100',           effect: { kind: 'collect-each-player', amount: 100 } },
  { id: 7,  type: 'chance', title: '前进到圣查尔斯广场',   description: '移动到圣查尔斯广场（第11格）',  effect: { kind: 'move', tileIndex: 11, collectStart: true } },
  { id: 8,  type: 'chance', title: '银行利息',            description: '获得 ¥1,000',                  effect: { kind: 'money', amount: 1000 } },
  { id: 9,  type: 'chance', title: '房屋维修费',          description: '每栋房屋 ¥250，每栋酒店 ¥1,000', effect: { kind: 'repairs', perHouse: 250, perHotel: 1000 } },
  { id: 10, type: 'chance', title: '后退三步',            description: '向后退 3 格',                   effect: { kind: 'move-relative', steps: -3 } },
  { id: 11, type: 'chance', title: '出狱免费卡',          description: '获得一张出狱卡',                effect: { kind: 'jail-card' } },
  { id: 12, type: 'chance', title: '前进到最近铁路',      description: '移动到最近的铁路，支付双倍租金', effect: { kind: 'move', tileIndex: 25, collectStart: true } },
  { id: 13, type: 'chance', title: '前进到最近公用设施',   description: '移动到最近的公用设施',          effect: { kind: 'move', tileIndex: 28, collectStart: true } },
  { id: 14, type: 'chance', title: '选举获胜',            description: '获得 ¥500',                    effect: { kind: 'money', amount: 500 } },
  { id: 15, type: 'chance', title: '小额罚款',            description: '支付 ¥150',                    effect: { kind: 'money', amount: -150 } },
  { id: 16, type: 'chance', title: '前进到海滨大道',      description: '移动到海滨大道（第39格）',      effect: { kind: 'move', tileIndex: 39, collectStart: true } },
];

export const COMMUNITY_CARDS: Card[] = [
  { id: 17, type: 'community', title: '银行错误',          description: '获得 ¥2,000',                  effect: { kind: 'money', amount: 2000 } },
  { id: 18, type: 'community', title: '医生费用',          description: '支付 ¥500',                    effect: { kind: 'money', amount: -500 } },
  { id: 19, type: 'community', title: '拍卖收益',          description: '获得 ¥500',                    effect: { kind: 'money', amount: 500 } },
  { id: 20, type: 'community', title: '入狱',              description: '直接入狱，不经过起点',          effect: { kind: 'jail' } },
  { id: 21, type: 'community', title: '出狱免费卡',        description: '获得一张出狱卡',                effect: { kind: 'jail-card' } },
  { id: 22, type: 'community', title: '前进到起点',        description: '直接移动到起点，领取 ¥2,000',  effect: { kind: 'move', tileIndex: 0, collectStart: false } },
  { id: 23, type: 'community', title: '人寿保险到账',      description: '获得 ¥1,000',                  effect: { kind: 'money', amount: 1000 } },
  { id: 24, type: 'community', title: '医院费用',          description: '支付 ¥1,000',                  effect: { kind: 'money', amount: -1000 } },
  { id: 25, type: 'community', title: '学费退款',          description: '获得 ¥500',                    effect: { kind: 'money', amount: 500 } },
  { id: 26, type: 'community', title: '生日礼金',          description: '获得 ¥100',                    effect: { kind: 'money', amount: 100 } },
  { id: 27, type: 'community', title: '咨询服务费',        description: '获得 ¥250',                    effect: { kind: 'money', amount: 250 } },
  { id: 28, type: 'community', title: '房屋维修评估',      description: '每栋房屋 ¥400，每栋酒店 ¥1,150', effect: { kind: 'repairs', perHouse: 400, perHotel: 1150 } },
  { id: 29, type: 'community', title: '遗产继承',          description: '获得 ¥1,000',                  effect: { kind: 'money', amount: 1000 } },
  { id: 30, type: 'community', title: '二等奖',            description: '获得 ¥250',                    effect: { kind: 'money', amount: 250 } },
  { id: 31, type: 'community', title: '街头募捐',          description: '支付 ¥500',                    effect: { kind: 'money', amount: -500 } },
  { id: 32, type: 'community', title: '建筑物估值',        description: '获得 ¥1,500',                  effect: { kind: 'money', amount: 1500 } },
];

export const ALL_CARDS: Card[] = [...CHANCE_CARDS, ...COMMUNITY_CARDS];

export function getShuffledChanceCards(): Card[] {
  return [...CHANCE_CARDS].sort(() => Math.random() - 0.5);
}

export function getShuffledCommunityCards(): Card[] {
  return [...COMMUNITY_CARDS].sort(() => Math.random() - 0.5);
}
