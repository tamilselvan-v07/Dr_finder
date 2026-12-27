/**
 * MedPulse TN — Realtime WebRTC WebSocket Signaling Server (Hardened)
 * Port: 8081 (0.0.0.0:8081)
 * Requires: JWT_SECRET (min 32 bytes, matching backend HS256 secret)
 */

const { WebSocketServer } = require('ws');
const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 8081;
const HOST = '0.0.0.0';
const JWT_SECRET = process.env.JWT_SECRET || '';
const MAX_PAYLOAD_BYTES = 64 * 1024;
const ROOM_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || 'http://localhost:5500,http://127.0.0.1:5500,http://localhost:8080,http://127.0.0.1:8080')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
);

if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, 'utf8') < 32) {
  console.error('[Signaling FATAL] JWT_SECRET env var must be set and at least 32 bytes (matching backend HS256 secret).');
  process.exit(1);
}

function base64UrlToBuffer(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
  return Buffer.from(padded, 'base64');
}

function verifyHs256Jwt(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(base64UrlToBuffer(headerB64).toString('utf8'));
    payload = JSON.parse(base64UrlToBuffer(payloadB64).toString('utf8'));
  } catch {
    return null;
  }

  if (!header || header.alg !== 'HS256') return null;

  const signingInput = `${headerB64}.${payloadB64}`;
  const expectedSig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(signingInput)
    .digest();

  let actualSig;
  try {
    actualSig = base64UrlToBuffer(sigB64);
  } catch {
    return null;
  }

  if (expectedSig.length !== actualSig.length || !crypto.timingSafeEqual(expectedSig, actualSig)) {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
  if (!payload.sub || !payload.role) return null;

  return {
    uid: payload.uid || null,
    email: String(payload.sub),
    role: String(payload.role).toLowerCase()
  };
}

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    return (url.searchParams.get('token') || '').trim();
  } catch {
    return '';
  }
}

// Room storage: Map<roomId, Set<WebSocket>>
const rooms = new Map();

// HTTP server for health check
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    status: 'ONLINE',
    service: 'MedPulse TN WebRTC Signaling Server',
    port: PORT,
    activeRooms: rooms.size,
    authRequired: true,
    timestamp: new Date().toISOString()
  }));
});

// WebSocket Server with Origin check, JWT verification, and payload cap
const wss = new WebSocketServer({
  server,
  maxPayload: MAX_PAYLOAD_BYTES,
  verifyClient: (info, done) => {
    const origin = info.req.headers.origin;
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return done(false, 403, 'Origin not allowed');
    }

    const token = extractToken(info.req);
    const verifiedUser = verifyHs256Jwt(token);
    if (!verifiedUser) {
      return done(false, 401, 'Valid JWT required');
    }

    info.req._verifiedUser = verifiedUser;
    return done(true);
  }
});

wss.on('connection', (ws, req) => {
  ws.roomId = null;
  ws.user = req._verifiedUser || null;

  if (!ws.user) {
    ws.close(4001, 'Unauthorized');
    return;
  }

  console.log(`[Signaling] Authenticated connection: ${ws.user.email} (${ws.user.role})`);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      const type = String(data.type || '');

      if (type === 'JOIN_ROOM') {
        const roomId = String(data.roomId || '').trim();
        if (!ROOM_ID_RE.test(roomId)) {
          ws.send(JSON.stringify({ type: 'ERROR', message: 'Invalid roomId format.' }));
          return;
        }

        if (ws.roomId && ws.roomId !== roomId) {
          leaveRoom(ws);
        }

        ws.roomId = roomId;
        if (!rooms.has(roomId)) {
          rooms.set(roomId, new Set());
        }

        const roomPeers = rooms.get(roomId);
        const existingPeersCount = roomPeers.size;
        roomPeers.add(ws);

        console.log(`[Signaling] ${ws.user.email} (${ws.user.role}) joined room: ${roomId} (Peers: ${roomPeers.size})`);

        ws.send(JSON.stringify({
          type: 'ROOM_JOINED',
          roomId,
          existingPeersCount
        }));

        roomPeers.forEach((client) => {
          if (client !== ws && client.readyState === 1) {
            client.send(JSON.stringify({
              type: 'PEER_JOINED',
              roomId,
              user: ws.user
            }));
          }
        });
      } else if (type === 'OFFER' || type === 'ANSWER' || type === 'SDP') {
        if (!ws.roomId) {
          ws.send(JSON.stringify({ type: 'ERROR', message: 'Join a room before sending SDP signals.' }));
          return;
        }
        if (data.roomId && data.roomId !== ws.roomId) {
          ws.send(JSON.stringify({ type: 'ERROR', message: 'Room mismatch rejected.' }));
          return;
        }
        const roomPeers = rooms.get(ws.roomId);
        if (roomPeers) {
          roomPeers.forEach((client) => {
            if (client !== ws && client.readyState === 1) {
              client.send(JSON.stringify({
                type,
                roomId: ws.roomId,
                sdp: data.sdp,
                sdpType: data.sdpType || (type === 'OFFER' ? 'offer' : 'answer'),
                sender: ws.user
              }));
            }
          });
        }
      } else if (type === 'ICE_CANDIDATE' || type === 'ICE' || type === 'CANDIDATE') {
        if (!ws.roomId) {
          ws.send(JSON.stringify({ type: 'ERROR', message: 'Join a room before sending ICE candidates.' }));
          return;
        }
        if (data.roomId && data.roomId !== ws.roomId) {
          ws.send(JSON.stringify({ type: 'ERROR', message: 'Room mismatch rejected.' }));
          return;
        }
        const roomPeers = rooms.get(ws.roomId);
        if (roomPeers) {
          roomPeers.forEach((client) => {
            if (client !== ws && client.readyState === 1) {
              client.send(JSON.stringify({
                type: 'ICE_CANDIDATE',
                roomId: ws.roomId,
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

    roomPeers.forEach((client) => {
      if (client.readyState === 1) {
        client.send(JSON.stringify({
          type: 'PEER_LEFT',
          roomId,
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
  console.log(`MedPulse TN WebRTC Signaling Server (JWT-protected)`);
  console.log(`Bound to: http://${HOST}:${PORT} (WebSocket: ws://${HOST}:${PORT})`);
  console.log(`========================================`);
});
