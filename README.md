# Jaffna Cooler City

Mobile-first, static-friendly Next.js app for a local appliance shop in Jaffna. It includes a bilingual landing page, honest Google review link, local photo frame studio, and printable QR poster. Photos are processed in the browser and are never sent to a server.

## Tech and folder structure

```text
app/                 App Router pages and global styles
  camera/            Camera and photo frame page
  qr/                Printable poster with generated QR codes
  review/            Review instructions and links
components/          Shared header/footer and client tools
config/shop.ts       All editable shop details, offers and products
public/images/       Replaceable SVG logo, shop and gallery placeholders
README.md            Setup and deployment guide
docs/PROJECT_GUIDE.docx  Word copy of this guide
```

The printable Word guide is also available as [PROJECT_GUIDE.docx](docs/PROJECT_GUIDE.docx).

## Setup

1. Install Node.js 20.9 or newer.
2. In this folder run `npm install`.
3. Edit `config/shop.ts`: replace the phone, WhatsApp digits, address, opening hours, Maps URL, Google review URL and social links. Replace products/offers with current details.
4. Replace `public/images/logo-placeholder.svg`, `shop-placeholder.svg` and `gallery-*.svg` with your own assets (keep filenames or update `config/shop.ts` and `app/page.tsx`). Use optimized WebP/JPEG for photos to keep the site fast. The Instagram link is set to `@coolercity_uoj`.
5. Run `npm run dev`, then open http://localhost:3000.

The camera requires HTTPS on a deployed site (localhost is also treated as secure). If access is denied or unavailable, the upload button lets customers choose a gallery photo. The QR page generates codes for the current site origin. Use the deployed domain before printing your permanent poster.

## Deploy free on Vercel

1. Create a Git repository and push this project to GitHub, GitLab or Bitbucket.
2. Sign in to Vercel, choose **Add New → Project**, and import that repository.
3. Keep the detected Next.js settings (install command `npm install`, build command `npm run build`). No environment variables are needed for this version.
4. Deploy. Vercel gives you a `*.vercel.app` HTTPS address. Test the camera, upload, share and print flows on a phone.
5. Replace `reviewLink` in `config/shop.ts` with the exact Google Business Profile review URL, then push the change to redeploy.

## Future customer data and MongoDB

This version has no database, login, backend storage, or customer tracking. If you later choose to store customer data, add a server-side API route and MongoDB Atlas connection using environment variables such as `MONGODB_URI` in Vercel Project Settings. Never put the URI in `config/shop.ts` or browser code. Add consent, a privacy notice, access controls and retention rules before collecting personal information. Customer photo files in this app remain on the device.

## Notes

- Google review button is identical for everyone; the app does not ask for a star rating or offer review rewards.
- Photo frame output sizes: 1080×1080, 1080×1350 and 1080×1920.
- Web Share uses the device share sheet when supported; unsupported browsers get a download fallback.
- Replace placeholder contact links before publishing.
