import { NextResponse } from 'next/server';
import { buildHealthPayload } from '@/src/lib/health';

export const dynamic = 'force-dynamic';

const HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  'Content-Type': 'application/json; charset=utf-8'
};

/** Fast, side-effect-free process liveness probe used by Render. */
export function GET() {
  return NextResponse.json(buildHealthPayload(), { status: 200, headers: HEADERS });
}

export function HEAD() {
  return new NextResponse(null, { status: 200, headers: HEADERS });
}
