import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Review from '@/lib/models/Review';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const admin = await isAdmin();
  const showAll = searchParams.get('all') === 'true' && admin;

  await connectDB();
  const filter = showAll ? {} : { approved: true };
  const reviews = await Review.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json(reviews);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const admin = await isAdmin();
    await connectDB();

    if (admin) {
      const review = await Review.create(body);
      return NextResponse.json(review, { status: 201 });
    }

    // public submission — goes to admin as pending (approved: false)
    const author = String(body.author || '').trim();
    const content = String(body.content || '').trim();
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    if (!author || !content) {
      return NextResponse.json({ error: 'Name and review are required' }, { status: 400 });
    }
    if (author.length > 100 || content.length > 1000) {
      return NextResponse.json({ error: 'Name or review is too long' }, { status: 400 });
    }
    const review = await Review.create({ author, content, rating, approved: false });
    return NextResponse.json({ ok: true, pending: true, id: review._id }, { status: 201 });
  } catch (err) {
    return errorResponse(err, 'Failed to save review');
  }
}
