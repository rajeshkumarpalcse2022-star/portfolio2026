import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { uploadBuffer } from '@/lib/cloudinary';

export async function POST(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file');
  const kind = formData.get('kind') || 'image';

  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });

  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');

  if (!isImage && !isVideo && !isPdf) {
    return NextResponse.json({ error: 'Only images, videos and PDFs allowed' }, { status: 400 });
  }
  if (file.size > 50 * 1024 * 1024) {
    return NextResponse.json({ error: 'Max 50 MB' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    if (isPdf) {
      const result = await uploadBuffer(buffer, {
        resource_type: 'raw',
        folder: 'portfolio/resumes',
        format: 'pdf',
      });
      return NextResponse.json({ url: result.secure_url, public_id: result.public_id });
    }

    if (isVideo) {
      const result = await uploadBuffer(buffer, {
        resource_type: 'video',
        folder: 'portfolio/videos',
      });
      return NextResponse.json({ url: result.secure_url, public_id: result.public_id });
    }

    // Images — Cloudinary auto-optimises; optional 4:5 crop for project covers
    const options = { folder: 'portfolio/images' };
    if (kind === 'cover') {
      options.transformation = [
        { aspect_ratio: '4:5', crop: 'fill', gravity: 'auto' },
        { width: 1200, height: 1500, crop: 'limit' },
        { quality: 'auto:good', fetch_format: 'auto' },
      ];
    } else {
      options.transformation = [{ quality: 'auto:good', fetch_format: 'auto' }];
    }

    const result = await uploadBuffer(buffer, options);
    return NextResponse.json({ url: result.secure_url, public_id: result.public_id });
  } catch (err) {
    console.error('[upload] Cloudinary error:', err?.message || err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
