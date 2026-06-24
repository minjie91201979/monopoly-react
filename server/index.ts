import { WebSocketServer, WebSocket } from 'ws';

interface PlayerConnection {
  ws: WebSocket;
  playerId: string;
  roomId: string;
}

const wss = new WebSocketServer({ port: 3001 });
const connections = new Map<WebSocket, PlayerConnection>();
const rooms = new Map<string, Set<WebSocket>>();

console.log('Game server running on ws://localhost:3001');

wss.on('connection', (ws) => {
  console.log('New connection');

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      console.log('Received:', msg);

      switch (msg.type) {
        case 'join_room': {
          const { roomId, playerId } = msg;
          connections.set(ws, { ws, playerId, roomId });

          if (!rooms.has(roomId)) {
            rooms.set(roomId, new Set());
          }
          rooms.get(roomId)!.add(ws);

          // Notify others
          broadcast(roomId, {
            type: 'player_joined',
            playerId,
          }, ws);
          break;
        }

        case 'game_action': {
          const conn = connections.get(ws);
          if (conn) {
            broadcast(conn.roomId, {
              type: 'game_action',
              playerId: conn.playerId,
              action: msg.action,
            }, ws);
          }
          break;
        }

        case 'leave_room': {
          const conn = connections.get(ws);
          if (conn) {
            broadcast(conn.roomId, {
              type: 'player_left',
              playerId: conn.playerId,
            });
            rooms.get(conn.roomId)?.delete(ws);
            connections.delete(ws);
          }
          break;
        }
      }
    } catch (e) {
      console.error('Invalid message:', e);
    }
  });

  ws.on('close', () => {
    const conn = connections.get(ws);
    if (conn) {
      rooms.get(conn.roomId)?.delete(ws);
      connections.delete(ws);
    }
  });
});

function broadcast(roomId: string, message: any, excludeWs?: WebSocket) {
  const room = rooms.get(roomId);
  if (!room) return;

  const data = JSON.stringify(message);
  room.forEach((client) => {
    if (client !== excludeWs && client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}
