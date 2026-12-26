import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import { RedisService } from './redis.service';

jest.mock('redis', () => ({
  createClient: jest.fn(),
}));

describe('RedisService', () => {
  const mockedCreateClient = createClient as jest.MockedFunction<
    typeof createClient
  >;

  beforeEach(() => {
    mockedCreateClient.mockReset();
  });

  it('consumeRateLimit allows when Redis is not ready (fail-open)', async () => {
    const config = {
      get: jest.fn((key: string, fallback?: string) => {
        if (key === 'REDIS_ENABLED') return 'false';
        return fallback;
      }),
    } as unknown as ConfigService;

    const service = new RedisService(config);
    await service.onModuleInit();

    expect(service.isReady()).toBe(false);
    expect(mockedCreateClient).not.toHaveBeenCalled();
    await expect(
      service.consumeRateLimit('rl:test', 1, 60),
    ).resolves.toBe(true);
  });

  it('uses REDIS_URL when configured (e.g. Upstash rediss://)', async () => {
    const client = {
      isOpen: true,
      on: jest.fn(),
      connect: jest.fn().mockResolvedValue(undefined),
      quit: jest.fn().mockResolvedValue(undefined),
    };
    mockedCreateClient.mockReturnValue(client as never);

    const url = 'rediss://default:secret@sample.upstash.io:6379';
    const config = {
      get: jest.fn((key: string, fallback?: string) => {
        if (key === 'REDIS_URL') return url;
        return fallback;
      }),
    } as unknown as ConfigService;

    const service = new RedisService(config);
    await service.onModuleInit();

    expect(mockedCreateClient).toHaveBeenCalledWith({ url });
    expect(service.isReady()).toBe(true);
  });

  it('uses host/port with optional auth and tls when REDIS_URL is absent', async () => {
    const client = {
      isOpen: true,
      on: jest.fn(),
      connect: jest.fn().mockResolvedValue(undefined),
      quit: jest.fn().mockResolvedValue(undefined),
    };
    mockedCreateClient.mockReturnValue(client as never);

    const config = {
      get: jest.fn((key: string, fallback?: string) => {
        if (key === 'REDIS_HOST') return 'redis.internal';
        if (key === 'REDIS_PORT') return '6380';
        if (key === 'REDIS_USERNAME') return 'default';
        if (key === 'REDIS_PASSWORD') return 'pw';
        if (key === 'REDIS_TLS') return 'true';
        return fallback;
      }),
    } as unknown as ConfigService;

    const service = new RedisService(config);
    await service.onModuleInit();

    expect(mockedCreateClient).toHaveBeenCalledWith({
      username: 'default',
      password: 'pw',
      socket: {
        host: 'redis.internal',
        port: 6380,
        tls: true,
      },
    });
    expect(service.isReady()).toBe(true);
  });
});
