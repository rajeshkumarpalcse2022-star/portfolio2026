import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Work from '@/lib/models/Work';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET(_, { params }) {
  const { id } = await params;
  await connectDB();
  const work = await Work.findById(id).lean();
  if (!work) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(work);
}

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();
    const work = await Work.findByIdAndUpdate(id, body, { new: true, runValidators: true }).lean();
    if (!work) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(work);
  } catch (err) {
    return errorResponse(err, 'Failed to update project');
  }
}

export async function DELETE(_, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    await connectDB();
    await Work.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err, 'Failed to delete project');
  }
}
