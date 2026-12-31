export interface SendPasswordResetEmailInput {
  toEmail: string;
  toName: string;
  resetUrl: string;
  expiresInMinutes: number;
}

export interface SendEmailVerificationEmailInput {
  toEmail: string;
  toName: string;
  verifyUrl: string;
  expiresInMinutes: number;
}

export interface IEmailService {
  sendPasswordResetEmail(input: SendPasswordResetEmailInput): Promise<void>;
  sendEmailVerificationEmail(input: SendEmailVerificationEmailInput): Promise<void>;
}
