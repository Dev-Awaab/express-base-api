import { Otp, OtpCreate, OtpFilter, OtpRepository } from '../../types';
import { generateOtp } from '../../lib';
import { OtpDocumentFields, OtpModel } from './models/otp.model';

export function newOtpMongooseRepository(): OtpRepository {
    function toOtp(doc: OtpDocumentFields): Otp {
        return {
            id: doc._id.toString(),
            code: doc.code,
            expires_at: doc.expires_at,
            type: doc.otp_type as any,
            model: doc.user_model as any,
            model_id: doc.model_id,
            created_at: doc.created_at,
        };
    }

    async function create(data: OtpCreate): Promise<Otp> {
        const code = generateOtp();
        const doc = await OtpModel.create({
            code,
            expires_at: new Date(Date.now() + 15 * 60 * 1000),
            otp_type: data.type,
            user_model: data.model,
            model_id: data.model_id,
        });
        return toOtp(doc.toObject() as unknown as OtpDocumentFields);
    }

    async function get(filter: OtpFilter): Promise<Otp> {
        const where = buildFilter(filter);
        const doc = await OtpModel.findOne({
            ...where,
            expires_at: { $gt: new Date() },
        })
            .sort({ created_at: -1 })
            .lean();
        return doc ? toOtp(doc as unknown as OtpDocumentFields) : null;
    }

    async function remove(filter: OtpFilter): Promise<void> {
        const where = buildFilter(filter);
        await OtpModel.deleteMany(where);
    }

    return { create, get, remove };
}

function buildFilter(filter: OtpFilter): Record<string, unknown> {
    const where: Record<string, unknown> = {};

    if (filter.code) where.code = filter.code;
    if (filter.type) where.otp_type = filter.type;
    if (filter.model) where.user_model = filter.model;
    if (filter.model_id) where.model_id = filter.model_id;

    return where;
}
