import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Search from '@/lib/models/Search';

export async function POST(request) {
  try {
    const { query } = await request.json();
    if (!query || query.trim().length < 2) {
      return NextResponse.json({ error: 'Query too short' }, { status: 400 });
    }

    const q = query.toLowerCase().trim();
    await connectDB();
    await Search.findOneAndUpdate(
      { query: q },
      { $inc: { count: 1 }, lastSearched: new Date() },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
