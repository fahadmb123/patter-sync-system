import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../application/errors/application.error';
import type {
  IEmailService,
  SendPasswordResetEmailInput,
} from '../../application/interfaces/services/email-service.interface';
import type { ILogger } from '../../application/interfaces/services/logger.interface';
import { envConfig } from '../../config/env.config';
import { DI_TOKENS } from '../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../shared/constants/messages/error/auth.error-messages';

const BREVO_SMTP_EMAIL_URL = 'https://api.brevo.com/v3/smtp/email';
const EMAIL_REQUEST_TIMEOUT_MS = 10_000;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildResetEmailHtml({
  toName,
  resetUrl,
  expiresInMinutes,
}: SendPasswordResetEmailInput): string {
  const safeName = escapeHtml(toName.trim() || 'there');
  const safeUrl = escapeHtml(resetUrl);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reset your PatterSync password</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#eaf0f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0b1220;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:20px;border:1px solid #dbe4f0;overflow:hidden;box-shadow:0 16px 40px rgba(15,23,42,0.08);">
      <tr>
        <td style="padding:32px 32px 24px 32px;">
          <div style="font-size:18px;font-weight:700;color:#1d4ed8;margin-bottom:16px;">PatterSync</div>
          <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;color:#0b1220;">Reset your password</h1>
          <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#334155;">Hi ${safeName},</p>
          <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#334155;">We received a request to reset the password for your PatterSync account. Click the button below to choose a new password.</p>
          <div style="text-align:center;margin:28px 0;">
            <a href="${safeUrl}" style="display:inline-block;padding:13px 28px;background:linear-gradient(135deg,#2563eb 0%,#1d4ed8 100%);color:#ffffff;text-decoration:none;border-radius:9999px;font-weight:700;font-size:14px;">Reset Password</a>
          </div>
          <p style="margin:0 0 16px 0;font-size:13px;line-height:1.6;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;">
            This link expires in <strong>${expiresInMinutes} minutes</strong> and can only be used once.
          </p>
          <p style="margin:0 0 8px 0;font-size:12px;color:#64748b;">If the button does not work, copy and paste this link into your browser:</p>
          <p style="margin:0;font-size:12px;line-height:1.5;word-break:break-all;color:#1d4ed8;">${safeUrl}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
          If you did not request a password reset, you can safely ignore this email.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildResetEmailText({
  toName,
  resetUrl,
  expiresInMinutes,
}: SendPasswordResetEmailInput): string {
  const safeName = toName.trim() || 'there';

  return [
    `Hi ${safeName},`,
    '',
    'We received a request to reset your PatterSync password.',
    `Open this link within ${expiresInMinutes} minutes to set a new password:`,
    resetUrl,
    '',
    'This link can only be used once. If you did not request this, ignore this email.',
  ].join('\n');
}

@injectable()
export class BrevoEmailService implements IEmailService {
  constructor(@inject(DI_TOKENS.Logger) private readonly _logger: ILogger) {}

  public async sendPasswordResetEmail(input: SendPasswordResetEmailInput): Promise<void> {
    if (!envConfig.BREVO_API_KEY || !envConfig.BREVO_SENDER_EMAIL) {
      this._logger.error('Brevo email delivery skipped: missing BREVO_API_KEY or BREVO_SENDER_EMAIL');

      ApplicationError.internal(
        AUTH_ERROR_MESSAGES.EMAIL_SERVICE_NOT_CONFIGURED,
        AUTH_ERROR_CODES.EMAIL_DELIVERY_FAILED,
      );
    }

    let response: Response;

    try {
      response = await fetch(BREVO_SMTP_EMAIL_URL, {
        method: 'POST',
        signal: AbortSignal.timeout(EMAIL_REQUEST_TIMEOUT_MS),
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          'api-key': envConfig.BREVO_API_KEY,
        },
        body: JSON.stringify({
          sender: { name: envConfig.BREVO_SENDER_NAME, email: envConfig.BREVO_SENDER_EMAIL },
          to: [{ email: input.toEmail, ...(input.toName.trim() ? { name: input.toName.trim() } : {}) }],
          subject: 'Reset your PatterSync password',
          htmlContent: buildResetEmailHtml(input),
          textContent: buildResetEmailText(input),
        }),
      });
    } catch (error) {
      this._logger.error('Brevo SMTP API request threw network or timeout error', {
        toEmail: input.toEmail,
        error: error instanceof Error ? error.message : String(error),
      });

      ApplicationError.internal(
        AUTH_ERROR_MESSAGES.EMAIL_DELIVERY_FAILED,
        AUTH_ERROR_CODES.EMAIL_DELIVERY_FAILED,
      );
    }

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');

      this._logger.error('Brevo SMTP API rejected password reset email', {
        status: response.status,
        toEmail: input.toEmail,
        responseBody: errorBody.slice(0, 300),
      });

      ApplicationError.internal(
        AUTH_ERROR_MESSAGES.EMAIL_DELIVERY_FAILED,
        AUTH_ERROR_CODES.EMAIL_DELIVERY_FAILED,
      );
    }

    const result = (await response.json().catch(() => ({}))) as { messageId?: string };

    this._logger.info('Dispatched Brevo password reset email', {
      toEmail: input.toEmail,
      messageId: result.messageId ?? null,
    });
  }
}
