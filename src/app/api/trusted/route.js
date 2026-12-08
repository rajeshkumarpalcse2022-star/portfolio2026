import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import TrustedBy from '@/lib/models/TrustedBy';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET() {
  await connectDB();
  let doc = await TrustedBy.findOne({ key: 'main' }).lean();
  if (!doc) {
    doc = await TrustedBy.create({
      key: 'main',
      label: 'Trusted By',
      text: '',
      brands: [],
    });
  }
  return NextResponse.json(doc);
}

export async function PATCH(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    await connectDB();
    const doc = await TrustedBy.findOneAndUpdate(
      { key: 'main' },
      { $set: body },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    return NextResponse.json(doc);
  } catch (err) {
    return errorResponse(err, 'Failed to save trusted brands');
  }
}
