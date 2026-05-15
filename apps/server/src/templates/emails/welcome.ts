const APP_STORE_URL =
  "https://apps.apple.com/us/app/pin-task-management/id6476941513";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.americandream.pinpoint";

interface WelcomeEmailData {
  tenantName: string;
}

export function welcomeEmail({ tenantName }: WelcomeEmailData): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
      <h1 style="font-size: 28px; font-weight: 600; color: #1a1a1a; margin: 0 0 16px 0;">
        Welcome to Pin x ${tenantName}! 🎉
      </h1>
      <p style="font-size: 16px; color: #4a4a4a; line-height: 1.6; margin: 0 0 24px 0;">
        You've been invited to join your team on <strong>Pin</strong>. Download the app to get started.
      </p>

      <div style="background: #f5f5f7; border-radius: 12px; padding: 16px 20px; margin: 24px 0;">
        <p style="font-size: 14px; color: #666; margin: 0; line-height: 1.5;">
          <strong style="color: #1a1a1a;">How to sign in:</strong><br/>
          Open Pin and sign in with this email address. If your email is connected to more than one organization, Pin will ask you which one to use.
        </p>
      </div>

      <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%; margin: 24px 0;">
        <tr>
          <td style="padding-bottom: 12px;">
            <a href="${APP_STORE_URL}" style="display: block; background: #000; color: #fff; text-decoration: none; padding: 14px 24px; border-radius: 10px; text-align: center;">
              <span style="font-size: 11px; font-weight: 400; display: block; margin-bottom: 2px;">Download on the</span>
              <span style="font-size: 18px; font-weight: 600;">App Store</span>
            </a>
          </td>
        </tr>
        <tr>
          <td>
            <a href="${PLAY_STORE_URL}" style="display: block; background: #000; color: #fff; text-decoration: none; padding: 14px 24px; border-radius: 10px; text-align: center;">
              <span style="font-size: 11px; font-weight: 400; display: block; margin-bottom: 2px; text-transform: uppercase;">Get it on</span>
              <span style="font-size: 18px; font-weight: 600;">Google Play</span>
            </a>
          </td>
        </tr>
      </table>

      <div style="background: #f5f5f7; border-radius: 12px; padding: 16px 20px; margin-top: 24px;">
        <p style="font-size: 14px; color: #666; margin: 0; line-height: 1.5;">
          <strong style="color: #1a1a1a;">Next steps:</strong><br/>
          Open the app, enter your email, and follow the prompts to set up your password or sign in.
        </p>
      </div>
    </div>
  `;
}
