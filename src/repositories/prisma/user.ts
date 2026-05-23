import { PrismaClient, Prisma } from '@prisma/client';
import { User, UserCreate, UserFilter, UserRepository, UserUpdate } from '../../types';
import { getPaginationData } from '../../lib';

interface UserStore {
    DB: PrismaClient;
}

export function newUserPrismaRepository(us: UserStore): UserRepository {
    async function create(data: UserCreate): Promise<User> {
        const result = await us.DB.user.create({
            data: {
                first_name: data.first_name,
                last_name: data.last_name,
                age_range: data.age_range,
                email: data.email,
                avatar_url: data.avatar_url,
                password: data.password,
                is_email_confirmed: data.is_email_confirmed || false,
            },
        });
        return result as unknown as User;
    }

    async function get(filter: UserFilter): Promise<User> {
        const where = buildWhereClause(filter);
        const result = await us.DB.user.findFirst({ where, orderBy: { created_at: 'desc' } });
        return result as unknown as User;
    }

    async function list(filter: UserFilter): Promise<User[]> {
        const where = buildWhereClause(filter);
        const { startIndex, size } = getPaginationData(filter);

        const results = await us.DB.user.findMany({
            where,
            orderBy: { created_at: 'desc' },
            skip: startIndex,
            take: size,
        });
        return results as unknown as User[];
    }

    async function count(filter: UserFilter): Promise<number> {
        const where = buildWhereClause(filter);
        return us.DB.user.count({ where });
    }

    async function update(filter: UserFilter, data: UserUpdate): Promise<User> {
        const where = buildWhereClause(filter);
        await us.DB.user.updateMany({
            where,
            data: {
                first_name: data.first_name,
                last_name: data.last_name,
                age_range: data.age_range,
                avatar_url: data.avatar_url,
                password: data.password,
                is_email_confirmed: data.is_email_confirmed,
                is_active: data.is_active,
            },
        });
        return get(filter);
    }

    async function remove(filter: UserFilter): Promise<void> {
        const where = buildWhereClause(filter);
        await us.DB.user.deleteMany({ where });
    }

    return { create, get, list, count, update, remove };
}

function buildWhereClause(filter: UserFilter): Prisma.UserWhereInput {
    const where: Prisma.UserWhereInput = {};

    if (filter.id) where.id = filter.id;
    if (filter.age_range) where.age_range = filter.age_range;
    if (filter.first_name) where.first_name = { equals: filter.first_name, mode: 'insensitive' };
    if (filter.last_name) where.last_name = { equals: filter.last_name, mode: 'insensitive' };
    if (filter.email) where.email = { equals: filter.email, mode: 'insensitive' };
    if (filter.is_active !== undefined) where.is_active = filter.is_active;
    if (filter.is_email_confirmed !== undefined) where.is_email_confirmed = filter.is_email_confirmed;

    if (filter.search) {
        where.OR = [
            { first_name: { contains: filter.search, mode: 'insensitive' } },
            { last_name: { contains: filter.search, mode: 'insensitive' } },
            { email: { contains: filter.search, mode: 'insensitive' } },
        ];
    }

    if (filter.from || filter.to) {
        where.created_at = {};
        if (filter.from) where.created_at.gte = new Date(filter.from);
        if (filter.to) where.created_at.lte = new Date(filter.to);
    }

    return where;
}
