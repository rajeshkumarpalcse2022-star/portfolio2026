import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import About from '@/lib/models/About';
import cloudinary, { uploadBuffer } from '@/lib/cloudinary';
import { isAdmin } from '@/lib/auth';

// GET — current resume info
export async function GET() {
  await connectDB();
  const doc = await About.findOne({ key: 'main' }).lean();
  return NextResponse.json({
    resume_url: doc?.resume_url || '',
    resume_filename: doc?.resume_filename || '',
  });
}

// POST — upload new resume PDF
export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get('file');
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });

  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) return NextResponse.json({ error: 'Only PDF allowed' }, { status: 400 });
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: 'Max 10 MB' }, { status: 400 });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadBuffer(buffer, {
      resource_type: 'raw',
      folder: 'portfolio/resumes',
      format: 'pdf',
      public_id: `resume-${Date.now()}`,
    });

    await connectDB();
    const doc = await About.findOneAndUpdate(
      { key: 'main' },
      {
        $set: {
          resume_url: result.secure_url,
          resume_filename: file.name || 'resume.pdf',
        },
      },
      { new: true, upsert: true }
    ).lean();

    return NextResponse.json({
      resume_url: doc.resume_url,
      resume_filename: doc.resume_filename,
    });
  } catch (err) {
    console.error('[resume] upload error:', err?.message || err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

// DELETE — remove resume
export async function DELETE() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const doc = await About.findOne({ key: 'main' }).lean();

    if (doc?.resume_url) {
      try {
        const match = doc.resume_url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\?[^\s]*)?$/i);
        if (match) {
          // raw public_ids keep the extension (e.g. portfolio/resumes/resume-123.pdf)
          await cloudinary.uploader.destroy(match[1], { resource_type: 'raw' });
        }
      } catch {}
    }

    await About.findOneAndUpdate(
      { key: 'main' },
      { $set: { resume_url: '', resume_filename: '' } },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[resume] delete error:', err?.message || err);
    return NextResponse.json({ error: 'Failed to delete resume' }, { status: 500 });
  }
}
