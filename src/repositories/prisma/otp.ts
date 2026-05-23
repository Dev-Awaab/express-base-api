import { PrismaClient, OtpType as PrismaOtpType, UserModel as PrismaUserModel, Prisma } from '@prisma/client';
import { Otp, OtpCreate, OtpFilter, OtpRepository } from '../../types';
import { generateOtp } from '../../lib';

interface OtpStore {
    DB: PrismaClient;
}

export function newOtpPrismaRepository(os: OtpStore): OtpRepository {
    async function create(data: OtpCreate): Promise<Otp> {
        const code = generateOtp();
        const result = await os.DB.otp.create({
            data: {
                code,
                expires_at: new Date(Date.now() + 15 * 60 * 1000),
                type: data.type as unknown as PrismaOtpType,
                model: data.model as unknown as PrismaUserModel,
                model_id: data.model_id,
            },
        });
        return result as unknown as Otp;
    }

    async function get(filter: OtpFilter): Promise<Otp> {
        const where = buildWhereClause(filter);
        const result = await os.DB.otp.findFirst({
            where: { ...where, expires_at: { gt: new Date() } },
            orderBy: { created_at: 'desc' },
        });
        return result as unknown as Otp;
    }

    async function remove(filter: OtpFilter): Promise<void> {
        const where = buildWhereClause(filter);
        await os.DB.otp.deleteMany({ where });
    }

    return { create, get, remove };
}

function buildWhereClause(filter: OtpFilter): Prisma.OtpWhereInput {
    const where: Prisma.OtpWhereInput = {};

    if (filter.code) where.code = filter.code;
    if (filter.type) where.type = filter.type as unknown as PrismaOtpType;
    if (filter.model) where.model = filter.model as unknown as PrismaUserModel;
    if (filter.model_id) where.model_id = filter.model_id;

    return where;
}
