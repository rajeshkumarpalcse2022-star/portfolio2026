import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Agreement from '@/lib/models/Agreement';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();
    const update = {};
    const fields = [
      'clientName',
      'clientEmail',
      'clientAddress',
      'scopeDescription',
      'timeline',
      'flexibility',
    ];
    fields.forEach((f) => {
      if (body[f] !== undefined) update[f] = String(body[f]);
    });
    if (body.totalCost !== undefined) update.totalCost = Number(body.totalCost) || 0;
    if (body.startDate !== undefined) update.startDate = new Date(body.startDate);
    if (Array.isArray(body.features)) update.features = body.features.map(String).filter(Boolean);
    if (Array.isArray(body.paymentTerms))
      update.paymentTerms = body.paymentTerms.map(String).filter(Boolean);

    const item = await Agreement.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!item) return NextResponse.json({ error: 'Agreement not found' }, { status: 404 });
    return NextResponse.json(item);
  } catch (err) {
    return errorResponse(err, 'Failed to update agreement');
  }
}

export async function DELETE(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    await connectDB();
    const item = await Agreement.findByIdAndDelete(id);
    if (!item) return NextResponse.json({ error: 'Agreement not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err, 'Failed to delete agreement');
  }
}
