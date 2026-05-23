import { FilterQuery } from 'mongoose';
import { User, UserCreate, UserFilter, UserRepository, UserUpdate } from '../../types';
import { getPaginationData } from '../../lib';
import { UserDocument, UserModel } from './models/user.model';

export function newUserMongooseRepository(): UserRepository {
    function toUser(doc: UserDocument): User {
        return {
            id: doc._id.toString(),
            first_name: doc.first_name,
            last_name: doc.last_name,
            age_range: doc.age_range as any,
            email: doc.email,
            avatar_url: doc.avatar_url,
            password: doc.password,
            is_email_confirmed: doc.is_email_confirmed,
            is_active: doc.is_active,
            created_at: doc.created_at,
            updated_at: doc.updated_at,
        };
    }

    async function create(data: UserCreate): Promise<User> {
        const doc = await UserModel.create(data);
        return toUser(doc);
    }

    async function get(filter: UserFilter): Promise<User> {
        const where = buildFilter(filter);
        const doc = await UserModel.findOne(where).sort({ created_at: -1 }).lean<UserDocument>();
        return doc ? toUser(doc as UserDocument) : null;
    }

    async function list(filter: UserFilter): Promise<User[]> {
        const where = buildFilter(filter);
        const { startIndex, size } = getPaginationData(filter);
        const docs = await UserModel.find(where)
            .sort({ created_at: -1 })
            .skip(startIndex)
            .limit(size)
            .lean<UserDocument[]>();
        return docs.map((d) => toUser(d as UserDocument));
    }

    async function count(filter: UserFilter): Promise<number> {
        const where = buildFilter(filter);
        return UserModel.countDocuments(where);
    }

    async function update(filter: UserFilter, data: UserUpdate): Promise<User> {
        const where = buildFilter(filter);
        await UserModel.updateMany(where, { $set: data });
        return get(filter);
    }

    async function remove(filter: UserFilter): Promise<void> {
        const where = buildFilter(filter);
        await UserModel.deleteMany(where);
    }

    return { create, get, list, count, update, remove };
}

function buildFilter(filter: UserFilter): FilterQuery<UserDocument> {
    const where: FilterQuery<UserDocument> = {};

    if (filter.id) where._id = filter.id;
    if (filter.email) where.email = { $regex: new RegExp(`^${filter.email}$`, 'i') };
    if (filter.first_name) where.first_name = { $regex: new RegExp(`^${filter.first_name}$`, 'i') };
    if (filter.last_name) where.last_name = { $regex: new RegExp(`^${filter.last_name}$`, 'i') };
    if (filter.age_range) where.age_range = filter.age_range;
    if (filter.is_active !== undefined) where.is_active = filter.is_active;
    if (filter.is_email_confirmed !== undefined) where.is_email_confirmed = filter.is_email_confirmed;

    if (filter.search) {
        where.$or = [
            { first_name: { $regex: filter.search, $options: 'i' } },
            { last_name: { $regex: filter.search, $options: 'i' } },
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
