import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const apiBase = process.env.API_BASE || process.env.NEXT_PUBLIC_API_BASE || '';
    const configured = !!apiBase;
    let host: string | undefined;
    try {
      if (apiBase) host = new URL(apiBase).host;
    } catch {
      // ignore invalid URL
    }

    return NextResponse.json({ apiBaseConfigured: configured, apiBaseHost: configured ? host : null });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Debug env route error', err);
    return NextResponse.json({ apiBaseConfigured: false }, { status: 500 });
  }
}
