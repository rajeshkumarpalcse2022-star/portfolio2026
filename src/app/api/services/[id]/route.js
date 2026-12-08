import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Service from '@/lib/models/Service';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();
    const service = await Service.findByIdAndUpdate(id, body, { new: true, runValidators: true }).lean();
    if (!service) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(service);
  } catch (err) {
    return errorResponse(err, 'Failed to update service');
  }
}

export async function DELETE(_, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    await connectDB();
    await Service.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return errorResponse(err, 'Failed to delete service');
  }
}
