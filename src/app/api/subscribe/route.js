import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Subscriber from '@/lib/models/Subscriber';

export async function POST(req) {
  try {
    const { email } = await req.json();
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    await connectDB();
    try {
      await Subscriber.create({ email: email.toLowerCase().trim() });
      return NextResponse.json({ success: true, message: 'Subscribed successfully!' }, { status: 201 });
    } catch (err) {
      if (err?.code === 11000) {
        return NextResponse.json({ success: true, message: 'Already subscribed!' }, { status: 200 });
      }
      throw err;
    }
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
