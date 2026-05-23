import './config';
import { connectDatabase } from './database';
import Server from './server';
import logger from './log';

async function main() {
    await connectDatabase();
    await Server.start();
}

main().catch((err) => {
    logger.fatal(err, '[Fatal] Failed to start server');
    process.exit(1);
});

process.on('uncaughtException', (err: Error) => {
    logger.fatal(err, '[UncaughtException]');
});

process.on('unhandledRejection', (err: Error) => {
    logger.fatal(err, '[UnhandledRejection]');
});
