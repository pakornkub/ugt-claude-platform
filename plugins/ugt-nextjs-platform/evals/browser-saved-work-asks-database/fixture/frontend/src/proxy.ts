import { NextResponse, type NextRequest } from 'next/server';

/** HTTP Basic auth for the whole app; closed when the variables are missing. */
export function proxy(req: NextRequest) {
  const { BASIC_AUTH_USER: user, BASIC_AUTH_PASSWORD: pass } = process.env;
  const want = user && pass ? `Basic ${btoa(`${user}:${pass}`)}` : null;
  if (want && req.headers.get('authorization') === want) return NextResponse.next();
  return new NextResponse('Unauthorized', { status: 401, headers: { 'WWW-Authenticate': 'Basic' } });
}
