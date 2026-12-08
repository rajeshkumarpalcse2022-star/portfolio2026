import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Inquiry from '@/lib/models/Inquiry';
import { isAdmin } from '@/lib/auth';

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const inquiries = await Inquiry.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json(inquiries);
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  await connectDB();
  const inquiry = await Inquiry.create({
    name: body.name || '',
    email: body.email || '',
    message: body.message || '',
    ip: body.ip || '',
  });
  return NextResponse.json(inquiry, { status: 201 });
}
