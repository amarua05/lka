import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Without these a deploy would go live with sign-in, order codes, emails or photos broken, so stop it here instead.
const REQUIRED = ["SESSION_SECRET", "CODE_SECRET", "CRON_SECRET", "RESEND_API_KEY", "EMAIL_FROM", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
const missing = REQUIRED.filter((name) => !process.env[name]);
if (process.env.NETLIFY && missing.length) throw new Error(`Add these environment variables in Netlify, then deploy again: ${missing.join(", ")}`);

const config: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }] },
};

export default withNextIntl(config);
