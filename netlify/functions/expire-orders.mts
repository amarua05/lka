/** Netlify runs this on the published site only. The work itself is in the route it calls. */
export default async (_req: Request, context: { site: { url?: string } }) => {
  const res = await fetch(`${context.site.url}/api/cron/expire-orders`, {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  if (!res.ok) throw new Error(`expire-orders answered ${res.status}`);
};

export const config = { schedule: "@hourly" };
