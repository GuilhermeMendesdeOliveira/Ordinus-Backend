import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { verifyAccessToken } from '../shared/utils/jwt.js';
import { logger } from '../shared/utils/logger.js';
import { env } from '../config/env.js';

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  clientId?: string;
  isAlive?: boolean;
}

interface WSEvent {
  type: string;
  payload: any;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Set<AuthenticatedWebSocket>> = new Map();

  initialize(server: Server) {
    if (!env.WS_ENABLED) {
      logger.info('WebSocket disabled');
      return;
    }

    this.wss = new WebSocketServer({
      server,
      path: env.WS_PATH,
    });

    this.wss.on('connection', (ws: AuthenticatedWebSocket, req) => {
      this.handleConnection(ws, req);
    });

    // Heartbeat interval
    const heartbeatInterval = setInterval(() => {
      this.wss?.clients.forEach((ws: AuthenticatedWebSocket) => {
        if (ws.isAlive === false) {
          return ws.terminate();
        }
        ws.isAlive = false;
        ws.ping();
      });
    }, 30000);

    this.wss.on('close', () => {
      clearInterval(heartbeatInterval);
    });

    logger.info({ path: env.WS_PATH }, 'WebSocket server initialized');
  }

  private handleConnection(ws: AuthenticatedWebSocket, req: any) {
    // Extract token from query string
    const url = new URL(req.url, `http://${req.headers.host}`);
    const token = url.searchParams.get('token');

    if (!token) {
      ws.close(4001, 'Token required');
      return;
    }

    try {
      const payload = verifyAccessToken(token);

      // Store user info on the WebSocket
      ws.userId = payload.sub;
      ws.isAlive = true;

      // Add to clients map
      const roomKey = (payload as any).role === 'client' ? `client:${payload.sub}` : `user:${payload.sub}`;
      if (!this.clients.has(roomKey)) {
        this.clients.set(roomKey, new Set());
      }
      this.clients.get(roomKey)!.add(ws);

      logger.info({ userId: payload.sub, role: payload.role }, 'WebSocket client connected');

      // Handle pong (heartbeat response)
      ws.on('pong', () => {
        ws.isAlive = true;
      });

      // Handle messages
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleMessage(ws, message);
        } catch {
          ws.send(JSON.stringify({ type: 'error', payload: { message: 'Invalid message format' } }));
        }
      });

      // Handle disconnect
      ws.on('close', () => {
        this.removeClient(ws, roomKey);
        logger.info({ userId: payload.sub }, 'WebSocket client disconnected');
      });

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connected',
        payload: { userId: payload.sub, timestamp: new Date().toISOString() },
      }));
    } catch {
      ws.close(4002, 'Invalid token');
    }
  }

  private handleMessage(ws: AuthenticatedWebSocket, message: any) {
    // Handle client messages (currently just echo)
    logger.debug({ userId: ws.userId, message }, 'WebSocket message received');
  }

  private removeClient(ws: AuthenticatedWebSocket, roomKey: string) {
    const room = this.clients.get(roomKey);
    if (room) {
      room.delete(ws);
      if (room.size === 0) {
        this.clients.delete(roomKey);
      }
    }
  }

  // Send event to a specific user
  sendToUser(userId: string, event: WSEvent) {
    const roomKey = `user:${userId}`;
    this.sendToRoom(roomKey, event);
  }

  // Send event to a specific client
  sendToClient(clientId: string, event: WSEvent) {
    const roomKey = `client:${clientId}`;
    this.sendToRoom(roomKey, event);
  }

  // Send event to all connected clients
  broadcast(event: WSEvent) {
    this.clients.forEach((room) => {
      room.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(event));
        }
      });
    });
  }

  private sendToRoom(roomKey: string, event: WSEvent) {
    const room = this.clients.get(roomKey);
    if (room) {
      room.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(event));
        }
      });
    }
  }

  // Event emitters for common events
  notifyNewNotification(userId: string, notification: any) {
    this.sendToUser(userId, {
      type: 'notification:new',
      payload: notification,
    });
  }

  notifyNotificationRead(userId: string, notificationId: string) {
    this.sendToUser(userId, {
      type: 'notification:read',
      payload: { id: notificationId },
    });
  }

  notifyProcessUpdated(userId: string, processId: string, changes: any) {
    this.sendToUser(userId, {
      type: 'process:updated',
      payload: { processId, changes },
    });
  }

  notifyNewMovement(userId: string, processId: string, movement: any) {
    this.sendToUser(userId, {
      type: 'process:movement',
      payload: { processId, movement },
    });
  }

  notifyContractStatus(userId: string, contractId: string, status: string) {
    this.sendToUser(userId, {
      type: 'contract:status',
      payload: { contractId, status },
    });
  }

  notifyDeadlineWarning(userId: string, deadline: any) {
    this.sendToUser(userId, {
      type: 'deadline:warning',
      payload: deadline,
    });
  }

  notifyDeadlineOverdue(userId: string, deadline: any) {
    this.sendToUser(userId, {
      type: 'deadline:overdue',
      payload: deadline,
    });
  }

  getConnectedClientsCount(): number {
    let count = 0;
    this.clients.forEach((room) => {
      count += room.size;
    });
    return count;
  }
}

export const wsManager = new WebSocketManager();
