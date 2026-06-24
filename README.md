# 大富翁 - Monopoly Game

基于 React 18 + Three.js 的 3D 大富翁棋盘游戏。

## 技术栈

- **React 18** - UI 框架
- **Three.js** - 3D 渲染引擎
- **@react-three/fiber** - React 声明式 Three.js
- **@react-three/drei** - Three.js 工具集
- **framer-motion** - UI 动画
- **TypeScript** - 类型安全

## 快速开始

```bash
npm install
npm run dev
```

打开 http://localhost:5173

## 项目结构

```
src/
├── components/
│   ├── three/        # Three.js 3D 组件
│   │   ├── ThreeCanvas.tsx
│   │   ├── Board.tsx
│   │   ├── Tile.tsx
│   │   ├── PlayerToken.tsx
│   │   ├── Building.tsx
│   │   └── Dice.tsx
│   └── ui/           # React UI 组件
│       ├── TopBar.tsx
│       ├── DicePanel.tsx
│       ├── ActionButtons.tsx
│       ├── GameLog.tsx
│       └── AIController.tsx
├── game/             # 纯游戏逻辑 (无依赖)
│   ├── GameEngine.ts
│   ├── types.ts
│   ├── Board.ts
│   ├── Cards.ts
│   └── Dice.ts
├── store/            # 状态管理
│   └── GameContext.tsx
├── pages/            # 页面
│   └── GamePage.tsx
└── server/           # WebSocket 游戏服务器
    └── index.ts
```

## 脚本

| 命令 | 说明 |
|:---|:---|
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run server` | 启动 WebSocket 游戏服务器 |
| `npm run dev:all` | 同时启动前后端 |
