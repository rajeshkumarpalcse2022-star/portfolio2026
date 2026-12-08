import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Lead from '@/lib/models/Lead';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();
    const update = {};
    ['name', 'email', 'phone', 'source', 'notes'].forEach((f) => {
      if (body[f] !== undefined) update[f] = String(body[f]);
    });
    if (body.status !== undefined && ['New', 'Contacted', 'Won', 'Lost'].includes(body.status)) {
      update.status = body.status;
    }
    const item = await Lead.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!item) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    return NextResponse.json(item);
  } catch (err) {
    return errorResponse(err, 'Failed to update lead');
  }
}

export async function DELETE(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    await connectDB();
    const item = await Lead.findByIdAndDelete(id);
    if (!item) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err, 'Failed to delete lead');
  }
}
