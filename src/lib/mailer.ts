import nodemailer from 'nodemailer';

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    console.info(
      JSON.stringify({
        event: 'transactional_email_simulated',
        to: params.to,
        subject: params.subject,
        timestamp: new Date().toISOString(),
      })
    );
    return { delivered: false, simulated: true };
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || '587'),
    secure: Number(process.env.SMTP_PORT || '587') === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'CRK Law Chambers <noreply@example.com>',
    to: params.to,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });

  return { delivered: true, simulated: false };
}
