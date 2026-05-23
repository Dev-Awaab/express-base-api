import Config from '../config';
import { Repository } from '../types';

import { getPrismaClient } from '../database/drivers/prisma';
import { newUserPrismaRepository } from './prisma/user';
import { newAdminPrismaRepository } from './prisma/admin';
import { newOtpPrismaRepository } from './prisma/otp';

import { newUserMongooseRepository } from './mongoose/user';
import { newAdminMongooseRepository } from './mongoose/admin';
import { newOtpMongooseRepository } from './mongoose/otp';

export function createRepositories(): Repository {
    if (Config.dbDriver === 'mongoose') {
        return {
            user: newUserMongooseRepository(),
            admin: newAdminMongooseRepository(),
            otp: newOtpMongooseRepository(),
        };
    }

    const DB = getPrismaClient();
    return {
        user: newUserPrismaRepository({ DB }),
        admin: newAdminPrismaRepository({ DB }),
        otp: newOtpPrismaRepository({ DB }),
    };
}
