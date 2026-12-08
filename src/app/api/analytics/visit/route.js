import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Visit from '@/lib/models/Visit';
import Search from '@/lib/models/Search';

function isPrivateIP(ip) {
  return !ip || ip === '::1' || ip === '127.0.0.1' ||
    ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.');
}

export async function POST(request) {
  try {
    const { page, referrer, source } = await request.json();
    const userAgent = request.headers.get('user-agent') || '';
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
               request.headers.get('x-real-ip') || '';

    let country = request.headers.get('x-vercel-ip-country') || request.headers.get('cf-ipcountry') || '';
    let city = request.headers.get('x-vercel-ip-city') || '';

    if (city) {
      try { city = decodeURIComponent(city); } catch {}
    }

    if (isPrivateIP(ip)) {
      city = 'Localhost';
      country = 'Dev';
    } else if (!country && !city && ip) {
      try {
        const geoRes = await fetch(`http://ip-api.com/json/${ip}?fields=status,city,countryCode`, { signal: AbortSignal.timeout(1500) });
        if (geoRes.ok) {
          const geo = await geoRes.json();
          if (geo.status === 'success') {
            city = geo.city || '';
            country = geo.countryCode || '';
          }
        }
      } catch {}
    }

    let searchQuery = '';
    try {
      if (referrer) {
        const refUrl = new URL(referrer);
        if (refUrl.hostname.includes('google.') || refUrl.hostname.includes('bing.') || refUrl.hostname.includes('yahoo.') || refUrl.hostname.includes('duckduckgo.')) {
          searchQuery = refUrl.searchParams.get('q') || refUrl.searchParams.get('p') || '';
        }
      }
    } catch {}

    await connectDB();

    if (searchQuery && searchQuery.trim().length >= 2) {
      const q = searchQuery.toLowerCase().trim();
      Search.findOneAndUpdate(
        { query: q },
        { $inc: { count: 1 }, lastSearched: new Date() },
        { upsert: true }
      ).catch(() => {});
    }

    await Visit.create({
      page: page || '/',
      referrer: referrer || '',
      userAgent,
      ip,
      country,
      city,
      source: source || '',
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Visit error:', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
