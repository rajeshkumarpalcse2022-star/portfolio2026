import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Setting from '@/lib/models/Setting';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  try {
    await connectDB();
    const doc = await Setting.findOne({ key: 'active_sessions' }).lean();
    const sessions = doc?.value || {};
    let count = 0;
    const now = Date.now();
    for (const key in sessions) {
      if (now - (sessions[key]?.lastSeen || 0) <= 15000) count++;
    }
    return NextResponse.json({ count, success: true });
  } catch {
    return NextResponse.json({ count: 0, success: false }, { status: 500 });
  }
}
