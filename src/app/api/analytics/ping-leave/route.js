import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Setting from '@/lib/models/Setting';

export async function POST(req) {
  try {
    const { sessionId } = await req.json();
    if (!sessionId) return NextResponse.json({ success: false }, { status: 400 });

    await connectDB();
    const doc = await Setting.findOne({ key: 'active_sessions' }).lean();
    if (doc?.value && doc.value[sessionId]) {
      const sessions = { ...doc.value };
      delete sessions[sessionId];
      await Setting.findOneAndUpdate(
        { key: 'active_sessions' },
        { key: 'active_sessions', value: sessions },
        { upsert: true }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
