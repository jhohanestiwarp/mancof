import { isNil } from 'lodash';
import { Inject, Injectable, Logger, Provider } from '@nestjs/common';
import { Redis } from 'ioredis';
import { ConfigService } from '@nestjs/config';
import { REDIS_CONSTANTS, RedisConfigType } from '../../common';

const DEFAULT_EXP_TIME = 25;

@Injectable()
export class RedisClientService {
  public readonly DEFAULT_EX: number;
  private readonly logger = new Logger(RedisClientService.name);

  constructor(
    private readonly config: ConfigService,
    @Inject(REDIS_CONSTANTS.REDIS_CLI_PROVIDER) public readonly cli: Redis
  ) {
    const { keyDefaultExp: redisEx } = this.config.get<RedisConfigType>("redis");
    this.DEFAULT_EX = redisEx || DEFAULT_EXP_TIME;
  }

  async acquireLock(options: {
    lockKey: string;
    value?: any;
    expTime: string | number;
    retry?: boolean
  }) {

    const cli = this.cli;
    const expTime = Math.trunc(+options.expTime * 60);

    const acquired = await cli.set(options.lockKey, options.value ?? 'locked', 'EX', expTime, 'NX');
    return acquired == "OK";
  }

  async releaseLock(lockKey: string): Promise<void> {
    if (isNil(lockKey))
      return;

    const cli = this.cli;
    try {
      await cli.del(lockKey);
    } catch (error) {
      this.logger.log(error);
    }
  }

  // Obtener el valor de key
  async getLock(lockKey: string): Promise<any> {
    if (isNil(lockKey)) {
      return null;
    }

    const cli = this.cli;
    try {
      return await cli.get(lockKey);
    } catch (error) {
      this.logger.error(error);
    }

    return null;
  }

  /**
   * Get all the keys in redis
   */
  async getKeys(): Promise<any> {

    this.logger.debug('Getting redis Keys')
    const REDIS_SEQUENCE_KEY = `${REDIS_CONSTANTS.KEY_PROJECT_PREFIX}:*`;
    const keys = await this.cli.keys(REDIS_SEQUENCE_KEY);
    keys.forEach((key) => console.log('Key:', key))
    return keys;
  }

  /**
   * Push a value to the list from the right
   * warning: this method is for rollback purposes
   * @param key List identifier
   * @param value Value to push in the list
   */
  async rightPushList(key: string, value: (string | number)[]) {
      await this.cli.rpush(key, ...value);
    }

  /**
   * Push a value to the list from the left
   * @param key List identifier
   * @param value Value to push in the list
   */
  async leftPushList(key: string, value: (string | number)[]) {
      await this.cli.lpush(key, ...value);
  }

  /**
   * Pop the first list value from the rigth
   * @param key List identifier
   */
  async rightPopList(key: string): Promise<any> {
    const value = await this.cli.rpop(key);
    return [value];
  }

  /**
   * Pop the range specified starting from the rigth
   * @param key List identifier
   */
  async rightPopRangeList(key: string, amount: number): Promise<any[]> {
    const elements = await this.cli.lrange(key, -1, -amount);
    elements.forEach(async (element) => {
      await this.cli.lrem(key, -1, element);
    });
    return elements;
  }


  /**
   * Get first value from right without pop
   * @param key List identifier
   */
  async getFirstRightValueList(key: string): Promise<any> {
    const value = await this.cli.lrange(key, -1, -1);
    return value;
  }

  /**
   * Get last value from right without pop
   * @param key List identifier
   */
  async getLastRightValueList(key: string): Promise<any> {
    const value = await this.cli.lrange(key, 0, 0);
    return value;
  }

  /**
   * Get the list length
   * @param key List identifier
   */
  async listLength(key: string): Promise<any> {
    const value = await this.cli.llen(key);
    return value;
  }

  /**
    * Establece un valor en Redis para la clave especificada.
    * @param key La clave en la que se almacenará el valor.
    * @param value El valor a almacenar. Puede ser una cadena de texto o un número.
    * @returns Una promesa que se resuelve cuando se ha establecido el valor en Redis.
    */
  async setValue(key: string, value: string | number): Promise<void> {
      await this.cli.set(key, value, 'NX');
  }
}

export const RedisProvider: Provider = {
  provide: REDIS_CONSTANTS.REDIS_CLI_PROVIDER,
  useFactory: (config: ConfigService) => {
    const logger = new Logger(Redis.name);

    const redisEnv = config.get<RedisConfigType>("redis");
    let { host, port, usePwd, pwd, isCluster, secure, ttl, natMap } = redisEnv;

    const password = (usePwd && pwd) || undefined;
    const connectTimeout = ttl;
    const conn = { host, port };

    const tls = secure == true ?
      {
        rejectUnauthorized: true,
        ...conn
      }
      : undefined;

    const redisOptions = {
      password,
      tls,
      connectTimeout,
      natMap
    };

    const redis = isCluster ? new Redis.Cluster(
      [
        conn
      ],
      {
        redisOptions,
        natMap
      }
    ) : new Redis(
      conn.port,
      conn.host,
      redisOptions
    );
    redis.on('connect', async () => {
      const message = `🚀 Se ha establecido conexión con redis redis${secure ? 's' : ''}://${host}:${port}`;
      console.log(message);
      logger.log(message);
    });

    redis.on('ready', async () => {
      const message = `✅ conexión a redis está saludable`;
      logger.debug(message);
    });

    redis.on('reconnecting', async () => {
      const message = `🛰️ Re-conectando con redis`;
      logger.warn(message);
    });

    redis.on('end', async () => {
      const message = `❌ Se ha cerrado toda comunicación con redis`;
      logger.error(message);
    });

    return redis;
  },
  inject: [ConfigService],
};

