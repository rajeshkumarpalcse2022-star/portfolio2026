import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import About from '@/lib/models/About';
import cloudinary from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

// GET — stream the resume PDF.
// Cloudinary delivery URLs on this account are ACL-blocked (401 "deny or ACL
// failure"), so we fetch through the signed Admin download endpoint instead
// and re-serve the file from our origin with proper inline/attachment headers.
//   /api/resume/view       → opens inside the browser / iframe (inline)
//   /api/resume/view?dl=1  → forces a download (attachment)
export async function GET(request) {
  try {
    await connectDB();
    const doc = await About.findOne({ key: 'main' }).lean();
    const resumeUrl = doc?.resume_url || '';

    if (!resumeUrl || !resumeUrl.includes('cloudinary.com')) {
      return NextResponse.json({ error: 'No resume found' }, { status: 404 });
    }

    const match = resumeUrl.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\?[^\s]*)?$/i);
    if (!match) {
      return NextResponse.json({ error: 'Invalid resume URL' }, { status: 400 });
    }
    // raw assets keep the extension in the public_id (e.g. portfolio/resumes/resume-123.pdf)
    const publicId = match[1];

    const wantsDownload = new URL(request.url).searchParams.get('dl') === '1';

    const signedUrl = cloudinary.utils.private_download_url(publicId, 'pdf', {
      resource_type: 'raw',
      type: 'upload',
      expires_at: Math.floor(Date.now() / 1000) + 600,
    });

    const upstream = await fetch(signedUrl, { cache: 'no-store' });
    if (!upstream.ok) {
      console.error('[resume/view] upstream fetch failed:', upstream.status);
      return NextResponse.json({ error: 'Failed to load resume' }, { status: 502 });
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    const filename = String(doc?.resume_filename || 'resume.pdf')
      .replace(/[\r\n"]/g, '')
      .trim() || 'resume.pdf';

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${wantsDownload ? 'attachment' : 'inline'}; filename="${filename}"`,
        'Cache-Control': 'public, max-age=300',
        'Content-Length': String(buffer.length),
      },
    });
  } catch (err) {
    console.error('[resume/view] error:', err?.message || err);
    return NextResponse.json({ error: 'Failed to load resume' }, { status: 500 });
  }
}
