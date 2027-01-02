# Gmail payslip email setup

The payslip email route reads its settings from `.env.local` at the project root. Fill in:

```env
GMAIL_USER=your-gmail-address@gmail.com
GMAIL_APP_PASSWORD=your-google-app-password
PAYROLL_SEND_PIN=choose-a-private-send-pin
```

Use a Google App Password for Gmail SMTP, not the normal Google account password. Google requires 2-Step Verification for App Passwords. Generate one in the Google Account security settings, then restart the Next.js dev server after saving `.env.local`.

The payslip button asks for `PAYROLL_SEND_PIN` before sending. `.env.local` is ignored by Git, so credentials stay out of source control. For a deployed app, set the same variables in the hosting provider's server environment settings.
