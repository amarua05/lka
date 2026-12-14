import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendMail(to: string, subject: string, html: string) {
  if (!resend) {
    console.log(`[email:dev] to=${to} subject=${subject}\n${html}`);
    return;
  }
  const { error } = await resend.emails.send({ from: process.env.EMAIL_FROM!, to, subject, html });
  if (error) throw new Error(error.message);
}
