import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Setting from '@/lib/models/Setting';

export async function POST(req) {
  try {
    const { sessionId, page } = await req.json();
    if (!sessionId) return NextResponse.json({ success: false }, { status: 400 });

    await connectDB();
    const doc = await Setting.findOne({ key: 'active_sessions' }).lean();
    let sessions = doc?.value || {};

    const now = Date.now();
    for (const key in sessions) {
      if (now - (sessions[key]?.lastSeen || 0) > 60000) delete sessions[key];
    }

    if (sessions[sessionId]) {
      sessions[sessionId].lastSeen = now;
      sessions[sessionId].page = page;
    } else {
      sessions[sessionId] = { lastSeen: now, page, startedAt: now };
    }

    await Setting.findOneAndUpdate(
      { key: 'active_sessions' },
      { key: 'active_sessions', value: sessions },
      { upsert: true }
    );

    return NextResponse.json({ success: true, active: Object.keys(sessions).length });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
