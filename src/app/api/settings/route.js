import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Setting from '@/lib/models/Setting';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const key = searchParams.get('key');
  await connectDB();
  if (key) {
    const row = await Setting.findOne({ key }).lean();
    return NextResponse.json(row || null);
  }
  const rows = await Setting.find().lean();
  return NextResponse.json(rows);
}

export async function PATCH(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { key, value } = await request.json();
    if (!key) return NextResponse.json({ error: 'Missing key' }, { status: 400 });
    await connectDB();
    const row = await Setting.findOneAndUpdate(
      { key },
      { key, value },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    return NextResponse.json(row);
  } catch (err) {
    return errorResponse(err, 'Failed to save setting');
  }
}
