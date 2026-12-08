import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Work from '@/lib/models/Work';
import { isAdmin } from '@/lib/auth';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const admin = await isAdmin();
  const showAll = searchParams.get('all') === 'true' && admin;

  await connectDB();
  const filter = showAll ? {} : { visible: true };
  const works = await Work.find(filter).sort({ sort_order: 1, createdAt: -1 }).lean();
  return NextResponse.json(works);
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json();
  await connectDB();
  const work = await Work.create(body);
  return NextResponse.json(work, { status: 201 });
}
