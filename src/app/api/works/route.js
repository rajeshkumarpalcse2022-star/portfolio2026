import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Work from '@/lib/models/Work';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const admin = await isAdmin();
  const category = searchParams.get('category');
  const showAll = searchParams.get('all') === 'true' && admin;

  await connectDB();
  const filter = {};
  if (!showAll) filter.visible = true;
  if (category && category !== 'All') filter.category = category;

  const works = await Work.find(filter).sort({ sort_order: 1, createdAt: -1 }).lean();
  return NextResponse.json(works);
}

export async function POST(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    await connectDB();
    const work = await Work.create(body);
    return NextResponse.json(work, { status: 201 });
  } catch (err) {
    return errorResponse(err, 'Failed to save project');
  }
}
