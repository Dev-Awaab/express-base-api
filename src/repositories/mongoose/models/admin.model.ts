import mongoose, { Schema, Document } from 'mongoose';
import { Role } from '../../../types/enums';

export interface AdminDocument extends Document {
    _id: mongoose.Types.ObjectId;
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
    password: string;
    is_active: boolean;
    role: string;
    is_newly_created: boolean;
    created_at: Date;
    updated_at: Date;
}

const AdminSchema = new Schema<AdminDocument>(
    {
        username: { type: String, required: true, unique: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        first_name: { type: String },
        last_name: { type: String },
        password: { type: String, required: true },
        is_active: { type: Boolean, default: true },
        role: { type: String, enum: Object.values(Role), default: Role.Admin },
        is_newly_created: { type: Boolean, default: true },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

export const AdminModel = mongoose.model<AdminDocument>('Admin', AdminSchema, 'admins');
