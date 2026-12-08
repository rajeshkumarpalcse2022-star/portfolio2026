import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Service from '@/lib/models/Service';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const admin = await isAdmin();
  const showAll = searchParams.get('all') === 'true' && admin;

  await connectDB();
  const filter = showAll ? {} : { visible: true };
  const services = await Service.find(filter).sort({ sort_order: 1, createdAt: 1 }).lean();
  return NextResponse.json(services);
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    await connectDB();
    const service = await Service.create(body);
    return NextResponse.json(service, { status: 201 });
  } catch (err) {
    return errorResponse(err, 'Failed to save service');
  }
}
