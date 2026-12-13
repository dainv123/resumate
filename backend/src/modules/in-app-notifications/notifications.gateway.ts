import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { isAllowedOrigin } from '../../common/http-origins';

@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: (origin, callback) => {
      callback(null, isAllowedOrigin(origin));
    },
    credentials: true,
  },
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(NotificationsGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(@ConnectedSocket() client: Socket): Promise<void> {
    const token =
      (client.handshake.auth?.token as string | undefined) ||
      this.bearerFromHeader(client.handshake.headers?.authorization);

    if (!token) {
      client.disconnect(true);
      return;
    }

    try {
      const secret =
        this.configService.get<string>('JWT_SECRET') || 'default-secret';
      const payload = this.jwtService.verify<{ sub: string }>(token, {
        secret,
      });
      const userId = payload.sub;
      if (!userId) {
        client.disconnect(true);
        return;
      }
      client.data.userId = userId;
      await client.join(this.room(userId));
    } catch (err) {
      this.logger.warn(
        `WS auth failed: ${err instanceof Error ? err.message : String(err)}`,
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(@ConnectedSocket() client: Socket): void {
    // room leave is automatic on disconnect
    void client;
  }

  emitToUser(userId: string, event: string, data: unknown): void {
    this.server.to(this.room(userId)).emit(event, data);
  }

  private room(userId: string): string {
    return `user:${userId}`;
  }

  private bearerFromHeader(header?: string | string[]): string | undefined {
    const raw = Array.isArray(header) ? header[0] : header;
    if (!raw?.startsWith('Bearer ')) return undefined;
    return raw.slice(7);
  }
}
