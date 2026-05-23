import { PrismaClient } from '@prisma/client';
import Config from '../../config';
import logger from '../../log';

let instance: PrismaClient;

export function getPrismaClient(): PrismaClient {
    if (instance) return instance;

    instance = new PrismaClient({
        log: [
            { emit: 'event', level: 'query' },
            { emit: 'event', level: 'error' },
            { emit: 'event', level: 'info' },
            { emit: 'event', level: 'warn' },
        ],
        datasources: { db: { url: Config.databaseUrl } },
    });

    if (Config.nodeEnv === 'development') {
        instance.$on('query', (e) => {
            logger.info({ query: e.query, params: e.params, duration: e.duration }, '[PRISMA][QUERY]');
        });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    instance.$on('error', (e) => logger.error(e as any, '[PRISMA][ERROR]'));
    instance.$on('info', (e) => logger.info(e as any, '[PRISMA][INFO]'));
    instance.$on('warn', (e) => logger.info(e as any, '[PRISMA][WARN]'));

    return instance;
}

export async function disconnectPrisma(): Promise<void> {
    if (instance) await instance.$disconnect();
}
