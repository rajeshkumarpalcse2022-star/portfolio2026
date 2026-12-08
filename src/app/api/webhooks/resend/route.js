import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Inquiry from '@/lib/models/Inquiry';

export async function POST(request) {
  try {
    const body = await request.json();

    if (body.type !== 'email.received') {
      return NextResponse.json({ error: 'Ignored: Not an email.received event' }, { status: 400 });
    }

    const { from, subject, text, html } = body.data;

    let name = 'Unknown Sender';
    let email = from;
    const match = from.match(/(.*)<(.*)>/);
    if (match) {
      name = match[1].trim().replace(/^"|"$/g, '') || 'Unknown Sender';
      email = match[2].trim();
    }

    let messageBody = text || html || '[No content]';
    const fullMessage = `SUBJECT: ${subject || 'No Subject'}\n\n${messageBody}`;

    await connectDB();
    await Inquiry.create({ name, email, message: fullMessage });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Webhook processing error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
