import { Resend } from 'resend';
import Config from '../../config';
import { EmailClientService, EmailUser, SendEmailTemplateParams, SendEmailTextParams } from '../../types';
import { EmailTypes } from '../../types/enums';
import logger from '../../log';

const resend = new Resend(Config.resendApiKey);

export function resendService(): EmailClientService {
    async function sendEmailText(params: SendEmailTextParams): Promise<void> {
        try {
            await resend.emails.send({
                from: formatFrom(params.from),
                to: formatTo(params.to),
                subject: params.subject || '',
                text: params.body,
                ...(params.reply_to && { reply_to: formatFrom(params.reply_to) }),
            });
        } catch (error) {
            logger.error(error, '[ResendService][SendEmailText] - error');
        }
    }

    async function sendEmailTemplate(params: SendEmailTemplateParams): Promise<void> {
        try {
            await resend.emails.send({
                from: formatFrom(params.from),
                to: formatTo(params.to),
                subject: params.subject || getDefaultSubject(params.emailType),
                html: buildHtml(params.emailType, params.templateData),
                ...(params.reply_to && { reply_to: formatFrom(params.reply_to) }),
            });
        } catch (error) {
            logger.error(error, '[ResendService][SendEmailTemplate] - error');
        }
    }

    return { sendEmailText, sendEmailTemplate };
}

function formatFrom(from: SendEmailTextParams['from']): string {
    if (typeof from === 'string') return from;
    const f = from as EmailUser;
    return f.name ? `${f.name} <${f.email}>` : f.email;
}

function formatTo(to: SendEmailTextParams['to']): string[] {
    if (typeof to === 'string') return [to];
    if (Array.isArray(to)) return to.map((t) => (typeof t === 'string' ? t : t.email));
    return [(to as EmailUser).email];
}

function getDefaultSubject(emailType: EmailTypes): string {
    switch (emailType) {
        case EmailTypes.ConfirmEmail:
            return 'Confirm your email';
        case EmailTypes.ResetPassword:
            return 'Reset your password';
        case EmailTypes.SetPassword:
            return 'Set your password';
        case EmailTypes.AdminCredentials:
            return 'Your admin account credentials';
        default:
            return '';
    }
}

// Replace these with your own HTML templates or a templating engine (e.g. react-email, mjml)
function buildHtml(emailType: EmailTypes, data: Record<string, unknown>): string {
    switch (emailType) {
        case EmailTypes.ConfirmEmail:
            return `<p>Your confirmation code: <strong>${data.otp}</strong></p>`;
        case EmailTypes.ResetPassword:
            return `<p>Your password reset code: <strong>${data.otp}</strong></p>`;
        case EmailTypes.SetPassword:
            return `<p>Your set-password code: <strong>${data.otp}</strong></p>`;
        case EmailTypes.AdminCredentials:
            return `<p>Username: <strong>${data.username}</strong><br>Temporary password: <strong>${data.password}</strong></p>`;
        default:
            throw new Error(`Unknown email type: ${emailType}`);
    }
}
