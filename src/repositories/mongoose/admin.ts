import { FilterQuery } from 'mongoose';
import { Admin, AdminCheck, AdminCreate, AdminFilter, AdminRepository, AdminUpdate } from '../../types';
import { getPaginationData } from '../../lib';
import { AdminDocument, AdminModel } from './models/admin.model';

export function newAdminMongooseRepository(): AdminRepository {
    function toAdmin(doc: AdminDocument): Admin {
        return {
            id: doc._id.toString(),
            username: doc.username,
            email: doc.email,
            first_name: doc.first_name,
            last_name: doc.last_name,
            password: doc.password,
            is_active: doc.is_active,
            role: doc.role as any,
            is_newly_created: doc.is_newly_created,
            created_at: doc.created_at,
            updated_at: doc.updated_at,
        };
    }

    async function create(data: AdminCreate): Promise<Admin> {
        const doc = await AdminModel.create(data);
        return toAdmin(doc);
    }

    async function get(filter: AdminFilter): Promise<Admin> {
        const where = buildFilter(filter);
        const doc = await AdminModel.findOne(where).sort({ created_at: -1 }).lean<AdminDocument>();
        return doc ? toAdmin(doc as AdminDocument) : null;
    }

    async function list(filter: AdminFilter): Promise<Admin[]> {
        const where = buildFilter(filter);
        const { startIndex, size } = getPaginationData(filter);
        const docs = await AdminModel.find(where)
            .sort({ created_at: -1 })
            .skip(startIndex)
            .limit(size)
            .lean<AdminDocument[]>();
        return docs.map((d) => toAdmin(d as AdminDocument));
    }

    async function count(filter: AdminFilter): Promise<number> {
        const where = buildFilter(filter);
        return AdminModel.countDocuments(where);
    }

    async function update(filter: AdminFilter, data: AdminUpdate): Promise<Admin> {
        const where = buildFilter(filter);
        await AdminModel.updateMany(where, { $set: data });
        return get(filter);
    }

    async function remove(filter: AdminFilter): Promise<void> {
        const where = buildFilter(filter);
        await AdminModel.deleteMany(where);
    }

    async function check(filter: AdminCheck): Promise<{ id: string }> {
        const doc = await AdminModel.findOne({
            $or: [{ email: filter.email }, { username: filter.username }],
        })
            .select('_id')
            .lean<AdminDocument>();
        return doc ? { id: doc._id.toString() } : { id: '' };
    }

    return { create, get, list, count, update, remove, check };
}

function buildFilter(filter: AdminFilter): FilterQuery<AdminDocument> {
    const where: FilterQuery<AdminDocument> = {};

    if (filter.id) where._id = filter.id;
    if (filter.email) where.email = { $regex: new RegExp(`^${filter.email}$`, 'i') };
    if (filter.username) where.username = { $regex: new RegExp(`^${filter.username}$`, 'i') };
    if (filter.is_active !== undefined) where.is_active = filter.is_active;
    if (filter.role) where.role = filter.role;
    if (filter.is_newly_created !== undefined) where.is_newly_created = filter.is_newly_created;

    if (filter.email_or_username) {
        where.$or = [
            { email: { $regex: new RegExp(`^${filter.email_or_username}$`, 'i') } },
            { username: { $regex: new RegExp(`^${filter.email_or_username}$`, 'i') } },
        ];
    }

    if (filter.search) {
        where.$or = [
            { first_name: { $regex: filter.search, $options: 'i' } },
            { last_name: { $regex: filter.search, $options: 'i' } },
            { username: { $regex: filter.search, $options: 'i' } },
            { email: { $regex: filter.search, $options: 'i' } },
        ];
    }

    if (filter.from || filter.to) {
        where.created_at = {};
        if (filter.from) where.created_at.$gte = new Date(filter.from);
        if (filter.to) where.created_at.$lte = new Date(filter.to);
    }

    return where;
}
