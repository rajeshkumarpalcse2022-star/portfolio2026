import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ClientProject from '@/lib/models/ClientProject';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    await connectDB();
    const items = await ClientProject.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (err) {
    return errorResponse(err, 'Failed to load projects');
  }
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    await connectDB();
    const item = await ClientProject.create({
      title: String(body.title || '').trim(),
      clientName: String(body.clientName || '').trim(),
      clientEmail: String(body.clientEmail || '').trim(),
      totalCost: Number(body.totalCost) || 0,
      status: ['In Progress', 'On Hold', 'Completed'].includes(body.status)
        ? body.status
        : 'In Progress',
    });
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    return errorResponse(err, 'Failed to save project');
  }
}
