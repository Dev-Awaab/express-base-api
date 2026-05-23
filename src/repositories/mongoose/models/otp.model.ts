import mongoose, { Schema } from 'mongoose';
import { OtpType, UserModel } from '../../../types/enums';

export interface OtpDocumentFields {
    _id: mongoose.Types.ObjectId;
    code: string;
    expires_at: Date;
    otp_type: string;
    user_model: string;
    model_id: string;
    created_at: Date;
}

const OtpSchema = new Schema(
    {
        code: { type: String, required: true },
        expires_at: { type: Date, required: true },
        otp_type: { type: String, enum: Object.values(OtpType), required: true },
        user_model: { type: String, enum: Object.values(UserModel), required: true },
        model_id: { type: String, required: true },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: false },
    }
);

export const OtpModel = mongoose.model('Otp', OtpSchema, 'otps');
