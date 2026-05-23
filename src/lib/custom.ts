import { customAlphabet } from 'nanoid';
import { ObjectSchema } from 'joi';

import { CalculatedPaginationData, PaginationParam, PaginationResponse, UnknownObject } from '../types';
import { DEFAULT_SIZE } from '../constants';

export function generateId(len = 15) {
    return customAlphabet('1234567890abcdefghijklmnopqrstuvwxyz', len)();
}

export function generateOtp() {
    return customAlphabet('1234567890', 6)();
}

export function generateRandomString(options: { length: number } = { length: 10 }) {
    return customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', options.length)();
}

export function getPaginationData(filter: PaginationParam): CalculatedPaginationData {
    const page = parseInt(filter.page, 10) || 1;
    const size = parseInt(filter.size, 10) || DEFAULT_SIZE;
    const startIndex = (page - 1) * size;
    const endIndex = page * size;

    return { page, size, startIndex, endIndex };
}

export function paginate<T>(total: number, filter: PaginationParam, data: T[]): PaginationResponse<T> {
    const { endIndex, size, page, startIndex } = getPaginationData(filter);

    const next = endIndex < total ? page + 1 : null;
    const previous = startIndex > 0 ? page - 1 : null;

    return {
        pagination: {
            total,
            size,
            current_page: page,
            next: next ? { page: next, size } : null,
            previous: previous ? { page: previous, size } : null,
        },
        data,
    };
}

export function validateSchema<T>(schema: ObjectSchema<T>, body: any, opts: any = {}): { error?: string; value?: T } {
    const { error, value } = schema.validate(body, {
        abortEarly: false,
        allowUnknown: opts.allowUnknown || false,
    });

    if (error) {
        let [
            {
                message: errorMessage,
                type: errorType,
                context: { key },
            },
        ] = error.details;

        if (errorType === 'any.required') errorMessage = `${key} is required`;

        if (errorType === 'string.pattern.base' && key === 'password') {
            errorMessage =
                'Password should be minimum of 8 characters, must contain at least 1 Uppercase letter, 1 lower case, 1 number and 1 special character';
        }

        if (errorType === 'string.pattern.base' && key === 'new_password') {
            errorMessage =
                'New password should be minimum of 8 characters, must contain at least 1 Uppercase letter, 1 lower case, 1 number and 1 special character';
        }

        if (errorType === 'object.unknown') {
            errorMessage = `Unknown/Unexpected parameter: '${error.details[0].context.key}'`;
        }

        return { error: errorMessage };
    }

    return { value };
}

export function stringify(data: UnknownObject, fields: string[]): UnknownObject {
    fields.forEach((field) => {
        if (data[field]) data[field] = JSON.stringify(data[field]);
    });

    return data;
}
