import nodemailer from 'nodemailer';

/**
 * Gmail SMTP mailer — configured via GMAIL_USER / GMAIL_APP_PASSWORD.
 * Returns null when credentials are missing.
 */
export function getMailer() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass },
  });
}

export function fromAddress() {
  const user = process.env.GMAIL_USER || 'rajeshpal81457@gmail.com';
  return `Rajesh <${user}>`;
}
