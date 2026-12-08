import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Inquiry from '@/lib/models/Inquiry';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();
    const inquiry = await Inquiry.findByIdAndUpdate(id, body, { new: true }).lean();
    if (!inquiry) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(inquiry);
  } catch (err) {
    return errorResponse(err, 'Failed to update inquiry');
  }
}

export async function DELETE(_, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    await connectDB();
    await Inquiry.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err, 'Failed to delete inquiry');
  }
}
