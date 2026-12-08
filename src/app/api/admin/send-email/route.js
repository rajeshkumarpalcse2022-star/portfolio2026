import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Inquiry from '@/lib/models/Inquiry';
import { isAdmin } from '@/lib/auth';
import { getMailer, fromAddress } from '@/lib/mailer';

export async function POST(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const to = formData.get('to');
    const subject = formData.get('subject');
    const message = formData.get('message');
    const file = formData.get('file');

    if (!to || !subject || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const mailer = getMailer();
    if (!mailer) {
      return NextResponse.json(
        { error: 'Email service not configured (GMAIL_USER / GMAIL_APP_PASSWORD missing)' },
        { status: 500 }
      );
    }

    const attachments = [];
    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      attachments.push({ filename: file.name, content: buffer });
    }

    await mailer.sendMail({
      from: fromAddress(),
      to,
      subject,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #080808; color: #ffffff; padding: 40px; border-radius: 16px; border: 1px solid #222;">
          <div style="text-align: center; margin-bottom: 30px;">
            <img src="https://sarang-space.site/photo/about%20me.png" alt="Rajesh" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid #ff6b1a; margin-bottom: 16px;" />
            <h2 style="margin: 0; color: #fff; font-size: 24px; letter-spacing: -0.5px;">Rajesh</h2>
            <p style="margin: 4px 0 0; color: #ff6b1a; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">Creative Developer</p>
          </div>
          <hr style="border: none; border-top: 1px solid #222; margin: 0 0 30px;" />
          <div style="font-size: 15px; line-height: 1.7; color: #d4d4d4; white-space: pre-wrap;">${message}</div>
          <hr style="border: none; border-top: 1px solid #222; margin: 40px 0 20px;" />
          <div style="text-align: center; color: #666; font-size: 12px;">
            <p style="margin: 0;">Sent directly from</p>
            <p style="margin: 4px 0 0;"><a href="https://sarang-space.site" style="color: #ff6b1a; text-decoration: none; font-weight: bold;">sarang-space.site</a></p>
          </div>
        </div>
      `,
      attachments: attachments.length > 0 ? attachments : undefined,
    });

    await connectDB();
    await Inquiry.create({
      name: 'Sent by Rajesh',
      email: to,
      message: `SUBJECT: ${subject}\n\n${message}`,
      read: true,
      sentMail: true,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Send email error:', err);
    return NextResponse.json(
      { error: typeof err?.message === 'string' ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
