import mongoose, { Schema, Document } from 'mongoose';
import { AgeRange } from '../../../types/enums';

export interface UserDocument extends Document {
    _id: mongoose.Types.ObjectId;
    first_name?: string;
    last_name?: string;
    age_range?: string;
    email: string;
    avatar_url?: string;
    password?: string;
    is_email_confirmed: boolean;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

const UserSchema = new Schema<UserDocument>(
    {
        first_name: { type: String },
        last_name: { type: String },
        age_range: { type: String, enum: Object.values(AgeRange) },
        email: { type: String, required: true, unique: true, lowercase: true },
        avatar_url: { type: String },
        password: { type: String },
        is_email_confirmed: { type: Boolean, default: false },
        is_active: { type: Boolean, default: true },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

export const UserModel = mongoose.model<UserDocument>('User', UserSchema, 'users');
