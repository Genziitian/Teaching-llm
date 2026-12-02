// Local preview identities exist only in this loopback server.
const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path');
const {
  dispatch,
  pollRoom,
  projectActivity,
  PACK_ETAG,
  PACK_NAME,
  authorizeAsset,
  asset
} = require('../classroom/rooms.cjs');
const dir = process.env.LESSON_PREVIEW_DIR || path.resolve('output/lesson-studio/preview');
const port = Number(process.env.PORT || 4178);
const actors = {
  teacher: {
    id: 'preview-teacher',
    name: 'Demo teacher',
    canTeach: true
  },
  student: {
    id: 'preview-student',
    name: 'Asha',
    canTeach: false
  },
  peer: {
    id: 'preview-peer',
    name: 'Kabir',
    canTeach: false
  }
};
const content = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  json: 'application/json',
  mp4: 'video/mp4',
  pack: 'application/octet-stream',
  webp: 'image/webp',
  pdf: 'application/pdf'
};
http.createServer(async (req, res) => {
  try {
    if (!['localhost:' + port, '127.0.0.1:' + port].includes(req.headers.host)) throw Object.assign(Error('Loopback preview only'), {
      status: 403
    });
    const u = new URL(req.url, 'http://localhost');
    let out,
      type = 'html';
    if (u.pathname === '/api/lesson-studio') {
      const user = actors[u.searchParams.get('demo')];
      if (!user) throw Object.assign(Error('Choose a preview identity'), {
        status: 401
      });
      const code = u.searchParams.get('room') || '',
        name = u.searchParams.get('asset');
      if (name) {
        if (name === PACK_NAME) {
          authorizeAsset(dir, user, code, name);
          res.setHeader('ETag', PACK_ETAG);
          if (req.headers['if-none-match'] === PACK_ETAG) {
            res.writeHead(304);
            return res.end();
          }
        }
        out = asset(dir, user, code, name);
        type = name.split('.').pop();
      } else {
        let action = null;
        if (req.method === 'POST') {
          if (req.headers['x-requested-with'] !== 'XMLHttpRequest') throw Object.assign(Error('Request header required'), {
            status: 403
          });
          let bytes = '';
          for await (const chunk of req) {
            bytes += chunk;
            if (bytes.length > 450000) throw Error('Request too large');
          }
          action = JSON.parse(bytes);
        }
        const activity = u.searchParams.get('view') === 'activity' && !user.canTeach;
        if (!action && u.searchParams.has('version')) {
          const abort = new AbortController();
          res.once('close', () => abort.abort());
          const snapshot = await pollRoom(dir, user, code, u.searchParams.get('version'), {
            activity,
            updates: u.searchParams.get('updates') === '1',
            wait: Number(u.searchParams.get('wait')),
            signal: abort.signal
          });
          if (!snapshot) {
            res.writeHead(204, {
              'Cache-Control': 'no-store'
            });
            return res.end();
          }
          out = JSON.stringify(activity ? projectActivity(snapshot, user) : snapshot);
        } else {
          const result = dispatch(dir, user, code, action);
          out = JSON.stringify(activity ? projectActivity(result, user) : result);
        }
        type = 'json';
      }
    } else if (u.pathname === '/') {
      out = '<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/lesson-studio-ui/studio.css"><main><section class="panel"><h1>Week 3 classroom preview</h1><p>Start a class as the teacher. Open a student in another tab and enter the room code.</p>' + Object.keys(actors).map(k => '<p><a target="_blank" href="/lesson-studio-ui/index.html?demo=' + k + '">' + actors[k].name + '</a></p>').join('') + '</section></main>';
    } else {
      const name = u.pathname.replace('/lesson-studio-ui/', '');
      if (!/^[a-z]+\.(html|js|css|json|mp4)$/.test(name)) throw Object.assign(Error('Unknown page'), {
        status: 404
      });
      out = fs.readFileSync(path.resolve('public/lesson-studio-ui', name));
      type = name.split('.').pop();
    }
    const length = Buffer.byteLength(out);
    const headers = {
      'Content-Type': content[type],
      'Content-Length': length,
      'Cache-Control': 'no-store'
    };
    if (type === 'mp4') {
      headers['Accept-Ranges'] = 'bytes';
      if (req.headers.range) {
        const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
        const start = range ? Number(range[1]) : length;
        const end = range?.[2] ? Math.min(length - 1, Number(range[2])) : length - 1;
        if (start >= length || start > end) {
          res.writeHead(416, {
            'Content-Range': 'bytes */' + length
          });
          return res.end();
        }
        res.writeHead(206, {
          ...headers,
          'Content-Range': 'bytes ' + start + '-' + end + '/' + length,
          'Content-Length': end - start + 1
        });
        return res.end(out.subarray(start, end + 1));
      }
    }
    res.writeHead(200, headers);
    res.end(out);
  } catch (e) {
    res.writeHead(e.status || 400, {
      'Content-Type': 'application/json'
    });
    res.end(JSON.stringify({
      error: e.message
    }));
  }
}).listen(port, '127.0.0.1', () => console.log('Lesson Studio preview http://127.0.0.1:' + port));
