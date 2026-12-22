/**
 * MedPulse TN — Realtime WebRTC WebSocket Signaling Server
 * Port: 8081 (0.0.0.0:8081)
 */

const { WebSocketServer } = require('ws');
const http = require('http');

const PORT = process.env.PORT || 8081;
const HOST = '0.0.0.0';

// HTTP server for health check
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    status: 'ONLINE',
    service: 'MedPulse TN WebRTC Signaling Server',
    port: PORT,
    activeRooms: rooms.size,
    timestamp: new Date().toISOString()
  }));
});

// WebSocket Server
const wss = new WebSocketServer({ server });

// Room storage: Map<roomId, Set<{ ws, user }>>
const rooms = new Map();

wss.on('connection', (ws, req) => {
  ws.roomId = null;
  ws.user = null;

  console.log(`[Signaling] New WebSocket connection from ${req.socket.remoteAddress}`);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      const type = data.type || '';
      const roomId = data.roomId || ws.roomId || 'ROOM-DEMO';

      if (type === 'JOIN_ROOM') {
        ws.roomId = roomId;
        ws.user = data.user || { name: 'User', role: 'patient' };

        if (!rooms.has(roomId)) {
          rooms.set(roomId, new Set());
        }

        const roomPeers = rooms.get(roomId);
        const existingPeersCount = roomPeers.size;

        // Add to room
        roomPeers.add(ws);

        console.log(`[Signaling] User "${ws.user.name}" (${ws.user.role}) joined room: ${roomId} (Peers count: ${roomPeers.size})`);

        // Send ROOM_JOINED to joining client
        ws.send(JSON.stringify({
          type: 'ROOM_JOINED',
          roomId: roomId,
          existingPeersCount: existingPeersCount
        }));

        // Broadcast PEER_JOINED to other room participants
        roomPeers.forEach((client) => {
          if (client !== ws && client.readyState === 1) { // 1 = OPEN
            client.send(JSON.stringify({
              type: 'PEER_JOINED',
              roomId: roomId,
              user: ws.user
            }));
          }
        });
      } else if (type === 'OFFER' || type === 'ANSWER' || type === 'SDP') {
        const roomPeers = rooms.get(roomId);
        if (roomPeers) {
          roomPeers.forEach((client) => {
            if (client !== ws && client.readyState === 1) {
              client.send(JSON.stringify({
                type: type,
                roomId: roomId,
                sdp: data.sdp,
                sdpType: data.sdpType || (type === 'OFFER' ? 'offer' : 'answer'),
                sender: ws.user
              }));
            }
          });
        }
      } else if (type === 'ICE_CANDIDATE' || type === 'ICE' || type === 'CANDIDATE') {
        const roomPeers = rooms.get(roomId);
        if (roomPeers) {
          roomPeers.forEach((client) => {
            if (client !== ws && client.readyState === 1) {
              client.send(JSON.stringify({
                type: 'ICE_CANDIDATE',
                roomId: roomId,
                candidate: data.candidate,
                sender: ws.user
              }));
            }
          });
        }
      } else if (type === 'LEAVE_ROOM' || type === 'END_CALL') {
        leaveRoom(ws);
      }
    } catch (err) {
      console.error('[Signaling Error]', err.message);
    }
  });

  ws.on('close', () => {
    leaveRoom(ws);
  });

  ws.on('error', (err) => {
    console.error('[Signaling Socket Error]', err.message);
  });
});

function leaveRoom(ws) {
  if (!ws.roomId) return;
  const roomId = ws.roomId;
  const roomPeers = rooms.get(roomId);

  if (roomPeers) {
    roomPeers.delete(ws);
    console.log(`[Signaling] Peer left room: ${roomId} (Remaining: ${roomPeers.size})`);

    // Broadcast PEER_LEFT to remaining peers
    roomPeers.forEach((client) => {
      if (client.readyState === 1) {
        client.send(JSON.stringify({
          type: 'PEER_LEFT',
          roomId: roomId,
          message: 'Participant disconnected from consultation.'
        }));
      }
    });

    if (roomPeers.size === 0) {
      rooms.delete(roomId);
      console.log(`[Signaling] Closed empty room: ${roomId}`);
    }
  }
  ws.roomId = null;
}

server.listen(PORT, HOST, () => {
  console.log(`========================================`);
  console.log(`MedPulse TN WebRTC Signaling Server`);
  console.log(`Bound to: http://${HOST}:${PORT} (WebSocket: ws://${HOST}:${PORT})`);
  console.log(`========================================`);
});
