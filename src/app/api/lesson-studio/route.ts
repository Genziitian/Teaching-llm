import { NextRequest, NextResponse } from 'next/server';
import { getSession, isAdminOrManager } from '@/lib/auth';
import path from 'node:path';
import { dispatch, pollRoom, projectActivity, asset, authorizeAsset, PACK_NAME, PACK_ETAG } from '../../../../classroom/rooms.cjs';
export const dynamic = 'force-dynamic';
const dir = process.env.LESSON_ROOM_DIR || path.join(process.cwd(), 'output/lesson-studio/rooms');
async function handle(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({
    error: 'Sign in to continue'
  }, {
    status: 401
  });
  const user = {
    id: session.userId,
    name: session.name,
    canTeach: isAdminOrManager(session.role)
  };
  const code = request.nextUrl.searchParams.get('room') || '';
  const name = request.nextUrl.searchParams.get('asset');
  const headers = {
    'Cache-Control': 'private, no-store'
  };
  try {
    if (name === PACK_NAME) {
      authorizeAsset(dir,user,code,name);
      const packHeaders = {'Cache-Control':'private, max-age=31536000, immutable','ETag':PACK_ETAG,'Vary':'Cookie, Authorization','Content-Type':'application/octet-stream'};
      if (request.headers.get('if-none-match') === PACK_ETAG) return new Response(null,{status:304,headers:packHeaders});
      return new Response(new Uint8Array(asset(dir,user,code,name)),{headers:packHeaders});
    }
    if (name) return new Response(new Uint8Array(asset(dir, user, code, name)), {
      headers: {
        ...headers,
        'Content-Type': name === 'week.pdf' ? 'application/pdf' : 'image/webp'
      }
    });
    let action = null;
    if (request.method === 'POST') {
      const body = await request.text();
      if (body.length > 450000) return NextResponse.json({
        error: 'Action too large'
      }, {
        status: 413
      });
      try {
        action = JSON.parse(body);
      } catch {
        return NextResponse.json({
          error: 'Invalid JSON'
        }, {
          status: 400
        });
      }
      if (!action || typeof action.type !== 'string') return NextResponse.json({
        error: 'Action required'
      }, {
        status: 400
      });
    }
    const query = request.nextUrl.searchParams;
    const version = query.get('version');
    const longPoll = !action && code && (query.get('updates') === '1' || query.has('wait'));
    const activity = query.get('view') === 'activity';
    const pollStarted = Date.now();
    const result = longPoll
      ? await pollRoom(dir,user,code,version,{updates:query.get('updates') === '1',wait:Number(query.get('wait')),signal:request.signal,activity})
      : dispatch(dir,user,code,action,version);
    if (result === null) return new Response(null, {status:204, headers});
    if (longPoll && Date.now() - pollStarted > 250) {
      const current = await getSession();
      if (!current || current.userId !== session.userId || current.role !== session.role)
        return NextResponse.json({error:'Session changed. Rejoin the class.'},{status:403,headers});
    }
    return NextResponse.json(activity ? projectActivity(result,user) : result, {
      headers
    });
  } catch (err: any) {
    return NextResponse.json({
      error: err.status ? err.message : 'Room request failed'
    }, {
      status: err.status || 500,
      headers
    });
  }
}
export const GET = handle;
export const POST = handle;
