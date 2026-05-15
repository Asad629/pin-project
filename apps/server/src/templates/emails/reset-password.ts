interface ResetPasswordEmailData {
  code: string;
}

export function resetPasswordEmail({ code }: ResetPasswordEmailData): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
      <h2 style="font-size: 24px; font-weight: 600; color: #1a1a1a; margin: 0 0 16px 0;">
        Reset your password
      </h2>
      <p style="font-size: 16px; color: #4a4a4a; line-height: 1.6; margin: 0 0 24px 0;">
        Use this code to reset your password:
      </p>
      <div style="background: #f5f5f5; border-radius: 8px; padding: 16px; text-align: center;">
        <h1 style="font-size: 32px; letter-spacing: 4px; font-family: monospace; margin: 0; color: #1a1a1a;">
          ${code}
        </h1>
      </div>
      <p style="font-size: 14px; color: #666; margin-top: 24px;">
        This code expires in 15 minutes. If you didn't request this, you can safely ignore this email.
      </p>
    </div>
  `;
}
