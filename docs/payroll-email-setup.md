# Gmail payslip email setup

The payslip email route reads its settings from `.env.local` at the project root. Fill in:

```env
GMAIL_USER=your-gmail-address@gmail.com
GMAIL_APP_PASSWORD=your-google-app-password
PAYROLL_SEND_PIN=choose-a-private-send-pin
MONGODB_URI=mongodb+srv://<db-user>:<db-password>@<cluster-host>/<database>?retryWrites=true&w=majority
MONGODB_DB=cooler_city
GEMINI_API_KEY=your-gemini-api-key
# Optional; defaults to gemini-3.5-flash-lite
GEMINI_VISION_MODEL=gemini-3.5-flash-lite
```

Use a Google App Password for Gmail SMTP, not the normal Google account password. Google requires 2-Step Verification for App Passwords. Generate one in the Google Account security settings, then restart the Next.js dev server after saving `.env.local`.

Email sending and saved payroll ask for `PAYROLL_SEND_PIN`. Use MongoDB Atlas for `MONGODB_URI`; create a database user with access to this app's database and allow your deployment's network access. Attendance is stored in the `payroll_months` collection, one document per employee and month. Set these server-only values in `.env.local` for local development and in Vercel Project Settings for production.

Image scanning sends each selected attendance image to the Gemini API using `GEMINI_API_KEY`. It returns an editable draft; staff names, dates, times, and leave marks must be reviewed before import. Do not put the API key in browser code. The images are sent to Google for processing and are not saved in MongoDB by this feature. Check your Google AI Studio plan and usage limits for the selected model.

`.env.local` is ignored by Git, so credentials stay out of source control. Restart the Next.js dev server after changing environment variables.
