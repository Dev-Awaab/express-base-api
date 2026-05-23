import Config from '../config';

export * from './tables';
export * from './drivers/prisma';
export * from './drivers/mongoose';

export async function connectDatabase(): Promise<void> {
    if (Config.dbDriver === 'mongoose') {
        const { connectMongoose } = await import('./drivers/mongoose');
        await connectMongoose();
    }
    // Prisma connects lazily on first query — no explicit connect needed
}
