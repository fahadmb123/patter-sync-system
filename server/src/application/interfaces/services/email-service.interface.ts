export interface SendPasswordResetEmailInput {
  toEmail: string;
  toName: string;
  resetUrl: string;
  expiresInMinutes: number;
}

export interface IEmailService {
  sendPasswordResetEmail(input: SendPasswordResetEmailInput): Promise<void>;
}
