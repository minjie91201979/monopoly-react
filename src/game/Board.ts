import { TileConfig } from './types';

export const BOARD_SIZE = 40;

export const BOARD_TILES: TileConfig[] = [
  // 底边 (index 0-9)
  { index: 0, type: 'start',        name: 'Start',         nameCN: '起点',          },
  { index: 1, type: 'property',     name: 'Mediterranean Ave', nameCN: '地中海大道',  group: 'brown',     price: 600,    rent: [20, 40, 60, 180, 320, 450],   houseCost: 500,    mortgageValue: 300,  },
  { index: 2, type: 'community',    name: 'Community Chest',  nameCN: '命运',          },
  { index: 3, type: 'property',     name: 'Baltic Ave',       nameCN: '波罗的海大道',  group: 'brown',     price: 600,    rent: [40, 60, 100, 300, 450, 600],   houseCost: 500,    mortgageValue: 300,  },
  { index: 4, type: 'tax',          name: 'Income Tax',       nameCN: '所得税',        taxAmount: 2000, },
  { index: 5, type: 'railroad',     name: 'Reading Railroad',  nameCN: '南方铁路',     price: 2000,   rent: [250, 500, 750, 1000],           mortgageValue: 1000, },
  { index: 6, type: 'property',     name: 'Oriental Ave',     nameCN: '东方大道',      group: 'lightblue', price: 1000,  rent: [60, 120, 180, 450, 560, 700],  houseCost: 500,    mortgageValue: 500,  },
  { index: 7, type: 'chance',       name: 'Chance',           nameCN: '机会',          },
  { index: 8, type: 'property',     name: 'Vermont Ave',      nameCN: '佛蒙特大道',    group: 'lightblue', price: 1000,  rent: [60, 120, 180, 450, 560, 700],  houseCost: 500,    mortgageValue: 500,  },
  { index: 9, type: 'property',     name: 'Connecticut Ave',   nameCN: '康涅狄格大道',  group: 'lightblue', price: 1200,  rent: [80, 140, 200, 500, 620, 800],  houseCost: 500,    mortgageValue: 600,  },

  // 左侧 (index 10-19)
  { index: 10, type: 'jail',         name: 'Jail',            nameCN: '监狱/参观',    },
  { index: 11, type: 'property',     name: 'St. Charles Pl',   nameCN: '圣查尔斯广场', group: 'pink',      price: 1400,  rent: [100, 160, 240, 600, 720, 900],   houseCost: 1000,    mortgageValue: 700,  },
  { index: 12, type: 'utility',      name: 'Electric Company', nameCN: '电力公司',      price: 1500,   rent: [],                                mortgageValue: 750,  },
  { index: 13, type: 'property',     name: 'States Ave',       nameCN: '州立大道',      group: 'pink',      price: 1400,  rent: [100, 160, 240, 600, 720, 900],   houseCost: 1000,    mortgageValue: 700,  },
  { index: 14, type: 'property',     name: 'Virginia Ave',     nameCN: '弗吉尼亚大道',  group: 'pink',      price: 1600,  rent: [120, 180, 280, 650, 780, 950],   houseCost: 1000,    mortgageValue: 800,  },
  { index: 15, type: 'railroad',     name: 'Pennsylvania Railroad', nameCN: '宾州铁路',  price: 2000,   rent: [250, 500, 750, 1000],           mortgageValue: 1000, },
  { index: 16, type: 'property',     name: 'St. James Pl',     nameCN: '圣詹姆斯广场',  group: 'orange',    price: 1800,  rent: [140, 200, 320, 750, 880, 1050],  houseCost: 1000,    mortgageValue: 900,  },
  { index: 17, type: 'community',    name: 'Community Chest',  nameCN: '命运',          },
  { index: 18, type: 'property',     name: 'Tennessee Ave',    nameCN: '田纳西大道',    group: 'orange',    price: 1800,  rent: [140, 200, 320, 750, 880, 1050],  houseCost: 1000,    mortgageValue: 900,  },
  { index: 19, type: 'property',     name: 'New York Ave',     nameCN: '纽约大道',      group: 'orange',    price: 2000,  rent: [160, 220, 360, 800, 920, 1100],  houseCost: 1000,    mortgageValue: 1000, },

  // 顶边 (index 20-29)
  { index: 20, type: 'free-parking',  name: 'Free Parking',    nameCN: '免费停车场',    },
  { index: 21, type: 'property',     name: 'Kentucky Ave',     nameCN: '肯塔基大道',    group: 'red',       price: 2200,  rent: [180, 260, 400, 900, 1050, 1250],  houseCost: 1500,    mortgageValue: 1100, },
  { index: 22, type: 'chance',       name: 'Chance',           nameCN: '机会',          },
  { index: 23, type: 'property',     name: 'Indiana Ave',      nameCN: '印第安纳大道',  group: 'red',       price: 2200,  rent: [180, 260, 400, 900, 1050, 1250],  houseCost: 1500,    mortgageValue: 1100, },
  { index: 24, type: 'property',     name: 'Illinois Ave',     nameCN: '伊利诺伊大道',  group: 'red',       price: 2400,  rent: [200, 280, 440, 950, 1100, 1300],  houseCost: 1500,    mortgageValue: 1200, },
  { index: 25, type: 'railroad',     name: 'B&O Railroad',      nameCN: 'B&O铁路',      price: 2000,   rent: [250, 500, 750, 1000],           mortgageValue: 1000, },
  { index: 26, type: 'property',     name: 'Atlantic Ave',     nameCN: '大西洋大道',    group: 'yellow',    price: 2600,  rent: [220, 300, 480, 1000, 1150, 1400], houseCost: 1500,    mortgageValue: 1300, },
  { index: 27, type: 'property',     name: 'Ventnor Ave',      nameCN: '文特诺大道',    group: 'yellow',    price: 2600,  rent: [220, 300, 480, 1000, 1150, 1400], houseCost: 1500,    mortgageValue: 1300, },
  { index: 28, type: 'utility',      name: 'Water Works',      nameCN: '水力公司',      price: 1500,   rent: [],                                mortgageValue: 750,  },
  { index: 29, type: 'property',     name: 'Marvin Gardens',   nameCN: '马文花园',      group: 'yellow',    price: 2800,  rent: [240, 320, 520, 1050, 1250, 1500], houseCost: 1500,    mortgageValue: 1400, },

  // 右侧 (index 30-39)
  { index: 30, type: 'go-to-jail',    name: 'Go To Jail',      nameCN: '入狱',          },
  { index: 31, type: 'property',     name: 'Pacific Ave',      nameCN: '太平洋大道',    group: 'green',     price: 3000,  rent: [260, 360, 560, 1200, 1400, 1700], houseCost: 2000,    mortgageValue: 1500, },
  { index: 32, type: 'property',     name: 'N. Carolina Ave',   nameCN: '北卡罗来纳大道', group: 'green',     price: 3000,  rent: [260, 360, 560, 1200, 1400, 1700], houseCost: 2000,    mortgageValue: 1500, },
  { index: 33, type: 'community',    name: 'Community Chest',  nameCN: '命运',          },
  { index: 34, type: 'property',     name: 'Pennsylvania Ave', nameCN: '宾夕法尼亚大道', group: 'green',     price: 3200,  rent: [280, 380, 600, 1300, 1500, 1800], houseCost: 2000,    mortgageValue: 1600, },
  { index: 35, type: 'railroad',     name: 'Short Line',       nameCN: '短线铁路',      price: 2000,   rent: [250, 500, 750, 1000],           mortgageValue: 1000, },
  { index: 36, type: 'chance',       name: 'Chance',           nameCN: '机会',          },
  { index: 37, type: 'property',     name: 'Park Place',       nameCN: '公园广场',      group: 'darkblue',  price: 3500,  rent: [350, 450, 700, 1350, 1600, 2000], houseCost: 2000,    mortgageValue: 1750, },
  { index: 38, type: 'tax',          name: 'Luxury Tax',       nameCN: '奢侈品税',      taxAmount: 1000, },
  { index: 39, type: 'property',     name: 'Boardwalk',        nameCN: '海滨大道',      group: 'darkblue',  price: 4000,  rent: [500, 600, 800, 1500, 1750, 2000], houseCost: 2000,    mortgageValue: 2000, },
];

export const GROUP_COLORS: Record<string, string> = {
  brown:     '#8B4513',
  lightblue: '#87CEEB',
  pink:      '#FF69B4',
  orange:    '#FF8C00',
  red:       '#DC143C',
  yellow:    '#FFD700',
  green:     '#228B22',
  darkblue:  '#00008B',
};

export const GROUP_NAMES: Record<string, string> = {
  brown:     '棕色组',
  lightblue: '浅蓝组',
  pink:      '粉色组',
  orange:    '橙色组',
  red:       '红色组',
  yellow:    '黄色组',
  green:     '绿色组',
  darkblue:  '深蓝组',
};

export const PLAYER_COLORS: Record<string, string> = {
  red:    '#FF4444',
  blue:   '#4488FF',
  green:  '#44CC44',
  yellow: '#FFCC00',
  purple: '#CC44CC',
  orange: '#FF8844',
};
