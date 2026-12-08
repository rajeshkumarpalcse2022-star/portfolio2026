import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Agreement from '@/lib/models/Agreement';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    await connectDB();
    const items = await Agreement.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (err) {
    return errorResponse(err, 'Failed to load agreements');
  }
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    await connectDB();
    const item = await Agreement.create({
      clientName: String(body.clientName || '').trim(),
      clientEmail: String(body.clientEmail || '').trim(),
      clientAddress: String(body.clientAddress || '').trim(),
      scopeDescription: String(body.scopeDescription || ''),
      features: Array.isArray(body.features) ? body.features.map(String).filter(Boolean) : [],
      totalCost: Number(body.totalCost) || 0,
      timeline: String(body.timeline || ''),
      startDate: body.startDate ? new Date(body.startDate) : new Date(),
      flexibility: String(body.flexibility || ''),
      paymentTerms: Array.isArray(body.paymentTerms)
        ? body.paymentTerms.map(String).filter(Boolean)
        : [],
    });
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    return errorResponse(err, 'Failed to save agreement');
  }
}
