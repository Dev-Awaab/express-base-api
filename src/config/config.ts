import 'dotenv/config';
import { NODE_ENV } from '../types/enums';

export type DbDriver = 'prisma' | 'mongoose';

export interface Config {
    port: number;
    nodeEnv: NODE_ENV;
    dbDriver: DbDriver;
    databaseUrl: string;
    databaseSchema: string;
    liveTailSourceToken: string;
    jwtSecret: string;
    jwtExpiry: string;
    mailgunApiKey: string;
    mailgunDomainName: string;
    sendGridApiKey: string;
    brevoApiKey: string;
    resendApiKey: string;
}

export const getConfig = (): Config => {
    const required: string[] = ['NODE_ENV', 'DATABASE_URL'];

    if (!process.env.CI) {
        required.forEach((variable) => {
            if (!process.env[variable]) throw new Error(`${variable} env not set`);
        });
    }

    const dbDriver = (process.env.DB_DRIVER as DbDriver) || 'prisma';
    if (!['prisma', 'mongoose'].includes(dbDriver)) {
        throw new Error(`DB_DRIVER must be 'prisma' or 'mongoose', got '${dbDriver}'`);
    }

    return {
        port: Number(process.env.PORT) || 6050,
        nodeEnv: (process.env.NODE_ENV as NODE_ENV) || NODE_ENV.DEVELOPMENT,
        dbDriver,
        databaseUrl: process.env.DATABASE_URL,
        databaseSchema: process.env.DATABASE_SCHEMA,
        liveTailSourceToken: process.env.LIVE_TAIL_SOURCE_TOKEN || 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        jwtSecret: process.env.JWT_SECRET || 'woohoo',
        jwtExpiry: process.env.JWT_EXPIRY || '2d',
        mailgunApiKey: process.env.MAILGUN_API_KEY || 'xxxxxxxxxxxxxxxxxxxxx',
        mailgunDomainName: process.env.MAILGUN_DOMAIN_NAME || 'domain',
        sendGridApiKey: process.env.SENDGRID_API_KEY || 'SG.xxxxxxxxxxxxxxxxx',
        brevoApiKey: process.env.BREVO_API_KEY || 'xxxxxxxxxxxxxxxxxx',
        resendApiKey: process.env.RESEND_API_KEY || 'xxxxxxxxxxxxxxxxxx',
    };
};
