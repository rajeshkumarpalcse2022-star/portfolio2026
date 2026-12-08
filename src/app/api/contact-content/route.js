import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ContactContent from '@/lib/models/ContactContent';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET() {
  await connectDB();
  let doc = await ContactContent.findOne({ key: 'main' }).lean();
  if (!doc) {
    doc = await ContactContent.create({ key: 'main' });
  }
  return NextResponse.json(doc);
}

export async function PATCH(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    await connectDB();
    const doc = await ContactContent.findOneAndUpdate(
      { key: 'main' },
      { $set: body },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    return NextResponse.json(doc);
  } catch (err) {
    return errorResponse(err, 'Failed to save contact content');
  }
}
