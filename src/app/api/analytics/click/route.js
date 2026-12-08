import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import AdClick from '@/lib/models/AdClick';

export async function POST(request) {
  try {
    const { label, url, page } = await request.json();
    if (!label) return NextResponse.json({ error: 'label required' }, { status: 400 });

    await connectDB();
    await AdClick.create({ label, url: url || '', page: page || '' });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
