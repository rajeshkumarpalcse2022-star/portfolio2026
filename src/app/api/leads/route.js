import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Lead from '@/lib/models/Lead';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    await connectDB();
    const items = await Lead.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (err) {
    return errorResponse(err, 'Failed to load leads');
  }
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    await connectDB();
    const item = await Lead.create({
      name: String(body.name || '').trim(),
      email: String(body.email || '').trim(),
      phone: String(body.phone || '').trim(),
      source: String(body.source || '').trim(),
      notes: String(body.notes || '').trim(),
      status: ['New', 'Contacted', 'Won', 'Lost'].includes(body.status) ? body.status : 'New',
    });
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    return errorResponse(err, 'Failed to save lead');
  }
}
