import { PrismaClient, Role as PrismaRole, Prisma } from '@prisma/client';
import { Admin, AdminCheck, AdminCreate, AdminFilter, AdminRepository, AdminUpdate } from '../../types';
import { getPaginationData } from '../../lib';

interface AdminStore {
    DB: PrismaClient;
}

export function newAdminPrismaRepository(as: AdminStore): AdminRepository {
    async function create(data: AdminCreate): Promise<Admin> {
        const result = await as.DB.admin.create({
            data: {
                username: data.username,
                email: data.email,
                first_name: data.first_name,
                last_name: data.last_name,
                password: data.password,
                role: data.role as unknown as PrismaRole,
            },
        });
        return result as unknown as Admin;
    }

    async function get(filter: AdminFilter): Promise<Admin> {
        const where = buildWhereClause(filter);
        const result = await as.DB.admin.findFirst({ where, orderBy: { created_at: 'desc' } });
        return result as unknown as Admin;
    }

    async function list(filter: AdminFilter): Promise<Admin[]> {
        const where = buildWhereClause(filter);
        const { startIndex, size } = getPaginationData(filter);

        const results = await as.DB.admin.findMany({
            where,
            orderBy: { created_at: 'desc' },
            skip: startIndex,
            take: size,
        });
        return results as unknown as Admin[];
    }

    async function count(filter: AdminFilter): Promise<number> {
        const where = buildWhereClause(filter);
        return as.DB.admin.count({ where });
    }

    async function update(filter: AdminFilter, data: AdminUpdate): Promise<Admin> {
        const where = buildWhereClause(filter);
        await as.DB.admin.updateMany({
            where,
            data: {
                first_name: data.first_name,
                last_name: data.last_name,
                password: data.password,
                ...(data.is_active !== undefined && { is_active: data.is_active }),
                ...(data.role && { role: data.role as unknown as PrismaRole }),
                is_newly_created: data.is_newly_created,
            },
        });
        return get(filter);
    }

    async function remove(filter: AdminFilter): Promise<void> {
        const where = buildWhereClause(filter);
        await as.DB.admin.deleteMany({ where });
    }

    async function check(filter: AdminCheck): Promise<{ id: string }> {
        const result = await as.DB.admin.findFirst({
            where: { OR: [{ email: filter.email }, { username: filter.username }] },
            select: { id: true },
        });
        return result || { id: '' };
    }

    return { create, get, list, count, update, remove, check };
}

function buildWhereClause(filter: AdminFilter): Prisma.AdminWhereInput {
    const where: Prisma.AdminWhereInput = {};

    if (filter.id) where.id = filter.id;
    if (filter.email) where.email = { equals: filter.email, mode: 'insensitive' };
    if (filter.username) where.username = { equals: filter.username, mode: 'insensitive' };
    if (filter.is_active !== undefined) where.is_active = filter.is_active;
    if (filter.role) where.role = filter.role as unknown as PrismaRole;
    if (filter.is_newly_created !== undefined) where.is_newly_created = filter.is_newly_created;

    if (filter.email_or_username) {
        where.OR = [
            { email: { equals: filter.email_or_username, mode: 'insensitive' } },
            { username: { equals: filter.email_or_username, mode: 'insensitive' } },
        ];
    }

    if (filter.search) {
        where.OR = [
            { first_name: { contains: filter.search, mode: 'insensitive' } },
            { last_name: { contains: filter.search, mode: 'insensitive' } },
            { username: { contains: filter.search, mode: 'insensitive' } },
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
