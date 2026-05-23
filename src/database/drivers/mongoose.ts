import mongoose from 'mongoose';
import Config from '../../config';
import logger from '../../log';

export async function connectMongoose(): Promise<void> {
    await mongoose.connect(Config.databaseUrl);
    logger.info({}, '[MONGOOSE] Connected');
}

export async function disconnectMongoose(): Promise<void> {
    await mongoose.disconnect();
    logger.info({}, '[MONGOOSE] Disconnected');
}
