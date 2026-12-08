import { NextResponse } from 'next/server';

/**
 * Convert thrown errors (Mongoose validation, cast, generic) into a JSON
 * response the admin UI can actually display to the user.
 */
export function errorResponse(err, fallback = 'Something went wrong') {
  if (err?.name === 'ValidationError') {
    const msg =
      Object.values(err.errors || {})
        .map((e) => e.message)
        .filter(Boolean)
        .join(', ') || fallback;
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  if (err?.name === 'CastError') {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }
  if (err?.code === 11000) {
    return NextResponse.json({ error: 'Duplicate value' }, { status: 409 });
  }
  console.error(err);
  const msg =
    typeof err?.message === 'string' && err.message.length < 300
      ? err.message
      : fallback;
  return NextResponse.json({ error: msg }, { status: 500 });
}
