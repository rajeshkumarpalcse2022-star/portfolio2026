import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import About from '@/lib/models/About';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET() {
  await connectDB();
  let doc = await About.findOne({ key: 'main' }).lean();
  if (!doc) {
    doc = await About.create({ key: 'main', heading: {}, blocks: [] });
  }
  return NextResponse.json(doc);
}

export async function PATCH(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    await connectDB();
    const doc = await About.findOneAndUpdate(
      { key: 'main' },
      { $set: body },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    return NextResponse.json(doc);
  } catch (err) {
    return errorResponse(err, 'Failed to save about content');
  }
}
