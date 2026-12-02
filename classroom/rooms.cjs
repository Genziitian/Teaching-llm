const fs = require('node:fs');
const path = require('node:path');
const {
  randomBytes,
  randomUUID
} = require('node:crypto');
function requireThat(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), {
    status
  });
}
const short = (value, max = 500) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const validPage = n => Number.isInteger(n) && n >= 1 && n <= 166;
function view(r, user) {
  const teacher = user.canTeach && r.owner === user.id;
  return {
    ...r,
    teacher,
    me: user.id,
    history: undefined,
    acceptedRequests: undefined,
    quiz: r.quiz && {
      id: r.quiz.id,
      prompt: r.quiz.prompt,
      closed: r.quiz.closed,
      mine: r.quiz.answers[user.id],
      answers: teacher ? r.quiz.answers : undefined,
      count: Object.keys(r.quiz.answers).length
    }
  };
}
const PACK_NAME = 'slides-v1.pack';
const PACK_ETAG = '"d0ed5e4daefb62f9a31a3f3ec663d5a17a6354586b43b6b6cd1eb593ad664695"';
// Atomic room updates replace the inode. Cache only the roster and version for
// unchanged polls, and re-read after a restart or an external replacement.
const roomIndexes = new Map();
// Reuse the latest committed snapshot across students waking on the same stroke.
const snapshots = new Map();
function remember(file, room, stat) {
  if (roomIndexes.size >= 256 && !roomIndexes.has(file)) roomIndexes.delete(roomIndexes.keys().next().value);
  snapshots.delete(file);
  if (stat.size <= 2 * 1024 * 1024) {
    if (snapshots.size >= 4) snapshots.delete(snapshots.keys().next().value);
    snapshots.set(file, room);
  }
  roomIndexes.set(file, {ino: stat.ino, mtime: stat.mtimeMs, size:stat.size, owner: room.owner, members:room.members, version:room.version});
}
function roomFile(dir, code) {
  requireThat(/^[A-F0-9]{12}$/.test(code), 'Enter the room code');
  return path.join(dir, code + '.json');
}
function memberIndex(dir, user, code) {
  const file = roomFile(dir, code);
  const stat = fs.statSync(file, {throwIfNoEntry:false});
  requireThat(stat, 'Room not found', 404);
  let index = roomIndexes.get(file);
  if (!index || index.ino !== stat.ino || index.mtime !== stat.mtimeMs || index.size !== stat.size) {
    remember(file, JSON.parse(fs.readFileSync(file,'utf8')), stat);
    index = roomIndexes.get(file);
  }
  requireThat(user.canTeach && index.owner === user.id || Object.hasOwn(index.members,user.id), 'Join this room first',403);
  return index;
}
function dispatch(dir, user, code, action, knownVersion = null) {
  if (!action && !code) return {
    canTeach: user.canTeach,
    name: user.name
  };
  if (action?.type === 'create') {
    requireThat(user.canTeach, 'Teacher account required', 403);
    fs.mkdirSync(dir, {
      recursive: true
    });
    const id = randomBytes(6).toString('hex').toUpperCase();
    const r = {
      code: id,
      owner: user.id,
      page: 9,
      mode: 'Notes',
      boardSettings: {'Notes-9': {graph:{a:1,h:0,k:0},step:0}},
      version: 0,
      members: {},
      pens: {},
      ink: {},
      stars: [],
      doubts: [],
      quiz: null,
      history: [],
      graph: {
        a: 1,
        h: 0,
        k: 0
      },
      step: 0
    };
    fs.writeFileSync(path.join(dir, id + '.json'), JSON.stringify(r), {
      flag: 'wx',
      mode: 0o600
    });
    return view(r, user);
  }
  if (!action && knownVersion !== null && String(memberIndex(dir,user,code).version) === knownVersion) return null;
  const file = roomFile(dir,code);
  requireThat(fs.existsSync(file), 'Room not found', 404);
  const r = JSON.parse(fs.readFileSync(file, 'utf8'));
  const teacher = user.canTeach && r.owner === user.id;
  requireThat(teacher || Object.hasOwn(r.members, user.id) || action?.type === 'join', 'Join this room first', 403);
  if (!action) return view(r, user);
  const a = action,
    member = () => requireThat(!teacher, 'Student action only', 403);
  const teach = () => requireThat(teacher, 'Teacher controls this action', 403);
  const board = () => {
    requireThat(teacher || r.pens[user.id], 'Pen permission required', 403);
    requireThat(a.page === r.page && a.mode === r.mode, 'The class changed boards. Try again.', 409);
    return r.ink[a.mode + '-' + a.page] ||= [];
  };
  let changedInkId;
  let retryKey;
  if (['ask','doubt'].includes(a.type) && a.clientRequestId !== undefined) {
    if (a.type === 'ask') teach(); else member();
    requireThat(typeof a.clientRequestId === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(a.clientRequestId), 'Invalid request id');
    retryKey = JSON.stringify([user.id,a.type,a.clientRequestId]);
    if (r.acceptedRequests?.[retryKey]) return view(r,user);
  }
  switch (a.type) {
    case 'join':
      if (!teacher) r.members[user.id] = user.name;
      break;
    case 'navigate':
      teach();
      requireThat(validPage(a.page) && ['Notes', 'Graph', 'Area model', 'Whiteboard'].includes(a.mode), 'Unknown board');
      r.boardSettings ||= {};
      r.boardSettings[r.mode + '-' + r.page] = {
        graph: r.graph,
        step: r.step
      };
      r.page = a.page;
      r.mode = a.mode;
      const saved = r.boardSettings[r.mode + '-' + r.page];
      r.graph = saved?.graph || {
        a: 1,
        h: 0,
        k: 0
      };
      r.step = saved?.step || 0;
      break;
    case 'grant':
      teach();
      requireThat(Object.hasOwn(r.members, a.id) && typeof a.allow === 'boolean', 'Invalid permission');
      r.pens[a.id] = a.allow;
      break;
    case 'stroke':
      {
        const ink = board();
        requireThat(typeof a.id === 'string' && /^[a-zA-Z0-9-]{1,60}$/.test(a.id) && ['Pen', 'Pencil', 'Highlighter', 'Line'].includes(a.tool) && /^#[a-f0-9]{6}$/i.test(a.color), 'Invalid stroke');
        const defaultWidth = { Pen: 4, Pencil: 2, Highlighter: 23, Line: 4 }[a.tool];
        const width = a.width === undefined ? defaultWidth : a.width;
        requireThat(Number.isFinite(width) && width >= 0.5 && width <= 64, 'Invalid stroke width');
        requireThat(Array.isArray(a.points) && a.points.length > 0 && a.points.length <= 6000 && a.points.every(p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && v >= 0 && v <= 1)), 'Invalid coordinates');
        if (ink.some(s => s.id === a.id)) break;
        changedInkId = a.id;
        ink.push({
          id: a.id,
          by: user.id,
          tool: a.tool,
          color: a.color,
          width,
          points: a.points
        });
        break;
      }
    case 'erase':
      {
        const ink = board(),
          i = ink.findIndex(s => s.id === a.id && (teacher || s.by === user.id));
        if (i >= 0) { changedInkId=a.id; ink.splice(i, 1); }
        break;
      }
    case 'graph':
      teach();
      requireThat([-3, -2, -1, 1, 2, 3].includes(a.a) && [a.h, a.k].every(v => Number.isInteger(v) && Math.abs(v) <= 4), 'Invalid graph');
      r.graph = {
        a: a.a,
        h: a.h,
        k: a.k
      };
      break;
    case 'step':
      teach();
      requireThat([0, 1, 2, 3].includes(a.step), 'Invalid step');
      r.step = a.step;
      break;
    case 'star':
      teach();
      requireThat(validPage(a.page), 'Invalid page');
      r.stars = r.stars.includes(a.page) ? r.stars.filter(n => n !== a.page) : [...r.stars, a.page];
      break;
    case 'ask':
      teach();
      requireThat(short(a.text), 'Enter a question');
      requireThat(!r.quiz || r.quiz.closed, 'Close the current question first');
      if (r.quiz) r.history.push(r.quiz);
      r.quiz = {
        id: randomUUID(),
        prompt: a.text.trim(),
        answers: {},
        closed: false
      };
      break;
    case 'answer':
      member();
      requireThat(r.quiz && !r.quiz.closed && r.quiz.id === a.id && short(a.text), 'Question closed or answer missing');
      r.quiz.answers[user.id] = a.text.trim();
      break;
    case 'close':
      teach();
      if (r.quiz) r.quiz.closed = true;
      break;
    case 'doubt':
      member();
      requireThat(validPage(a.page) && short(a.text), 'Enter your doubt');
      r.doubts.push({
        id: randomUUID(),
        authorId: user.id,
        name: user.name,
        page: a.page,
        text: a.text.trim(),
        votes: [],
        reply: ''
      });
      break;
    case 'vote':
    case 'reply':
      {
        const d = r.doubts.find(d => d.id === a.id);
        requireThat(d, 'Unknown doubt');
        if (a.type === 'reply') {
          teach();
          requireThat(short(a.text), 'Enter your reply');
          d.reply = a.text.trim();
        } else if (!d.votes.includes(user.id)) d.votes.push(user.id);
        break;
      }
    default:
      requireThat(false, 'Unknown action');
  }
  r.boardSettings ||= {};
  r.boardSettings[r.mode + '-' + r.page] = {
    graph: r.graph,
    step: r.step
  };
  if (retryKey) {
    r.acceptedRequests ||= {};
    r.acceptedRequests[retryKey] = true;
  }
  r.version++;
  fs.writeFileSync(file + '.tmp', JSON.stringify(r), {
    mode: 0o600
  });
  fs.renameSync(file + '.tmp', file);
  remember(file,r,fs.statSync(file));
  notifyCommit(file, r, a.type, changedInkId);
  return view(r, user);
}
// Keep compact mutation descriptors; stroke point arrays stay in the persistent room.
const journal = new Map();
const listeners = new Map();
let pendingCount = 0;
const changedFields = {
  join:['members'], grant:['pens'], navigate:['page','mode','graph','step','boardSettings'],
  graph:['graph','boardSettings'], step:['step','boardSettings'], star:['stars'],
  ask:['quiz'], close:['quiz'], answer:['quiz'], doubt:['doubts'], vote:['doubts'], reply:['doubts']
};
function notifyCommit(file, r, type, inkId) {
  if (journal.size >= 128 && !journal.has(file)) journal.delete(journal.keys().next().value);
  const entries = journal.get(file) || [];
  if (entries.length && entries.at(-1).version !== r.version - 1) entries.length=0;
  entries.push({version:r.version,type,inkId,board:r.mode+'-'+r.page});
  if (entries.length > 128) entries.shift();
  journal.set(file,entries);
  for (const finish of listeners.get(file) || []) {
    if (finish.activity && ['stroke','erase','graph','step'].includes(type)) continue;
    finish();
  }
}
function waitForCommit(file, seconds, signal, activity) {
  requireThat(pendingCount < 2048 && (listeners.get(file)?.size || 0) < 512, 'Class is busy. Reconnect shortly.',503);
  return new Promise(resolve=>{
    const queue = listeners.get(file) || new Set();
    function finish() {
      if (!queue.delete(finish)) return;
      clearTimeout(timer);
      signal?.removeEventListener('abort',finish);
      if (!queue.size) listeners.delete(file);
      pendingCount--;
      resolve();
    }
    const timer=setTimeout(finish,seconds*1000);
    finish.activity = activity;
    listeners.set(file,queue);
    queue.add(finish);
    pendingCount++;
    signal?.addEventListener('abort',finish,{once:true});
    if (signal?.aborted) finish();
  });
}
async function pollRoom(dir,user,code,version,{updates=false,wait=0,signal=undefined,activity=false}={}) {
  const file=roomFile(dir,code);
  let index=memberIndex(dir,user,code);
  const base = typeof version==='string' && /^(0|[1-9]\d*)$/.test(version) ? Number(version) : -1;
  if (base===index.version) {
    const seconds=Math.min(15,Math.max(0,Number(wait)||0));
    if (!seconds) return null;
    await waitForCommit(file,seconds,signal,activity && !(user.canTeach && index.owner===user.id));
    if (signal?.aborted) return null;
    index=memberIndex(dir,user,code);
    if (base===index.version) return null;
  }
  const snapshot=snapshots.get(file);
  const room=snapshot ? view(snapshot,user) : dispatch(dir,user,code,null);
  const entries=(journal.get(file)||[]).filter(e=>e.version>base);
  if (!updates || base<0 || entries.length!==room.version-base || entries[0]?.version!==base+1 || entries.at(-1)?.version!==room.version) return room;
  const changes={}, touched=new Map(), inkChanges={};
  for (const e of entries) {
    for (const field of changedFields[e.type]||[]) changes[field]=room[field];
    if (e.inkId && !(activity && !room.teacher)) {
      if (!touched.has(e.board)) touched.set(e.board,new Set());
      touched.get(e.board).add(e.inkId);
    }
  }
  for (const [board,ids] of touched) {
    inkChanges[board]={removed:[...ids],added:(room.ink[board]||[]).filter(s=>ids.has(s.id))};
  }
  return {baseVersion:base, version:room.version, teacher:room.teacher, changes, inkChanges};
}
// An allowlist keeps new board features private by default in the activity feed.
function projectActivity(result,user) {
  if (!result || result.teacher || result.view === 'activity') return result;
  const incremental = Object.hasOwn(result,'baseVersion');
  if (!incremental && !result.code) return result; // lobby
  const source=incremental ? result.changes : result;
  const fields={};
  for (const field of ['code','me','teacher','version','mode','page','quiz','stars']) {
    if (Object.hasOwn(source,field)) fields[field]=source[field];
  }
  if (source.members) {
    fields.members={};
    fields.studentCount=Object.keys(source.members).length;
  }
  if (source.pens) fields.pens={[user.id]:Boolean(source.pens[user.id])};
  if (source.doubts) fields.doubts=source.doubts.map(d=>{
    const votedByMe=d.votes.includes(user.id);
    return {id:d.id,page:d.page,text:d.text,reply:d.reply,
      name:d.authorId===user.id ? 'You' : 'Student',voteCount:d.votes.length,
      votedByMe,votes:votedByMe ? [user.id] : []};
  });
  if (incremental) return {view:'activity',baseVersion:result.baseVersion,version:result.version,changes:fields,inkChanges:{}};
  return {view:'activity',...fields};
}
function authorizeAsset(dir, user, code, name) {
  requireThat(Boolean(code), 'Join this room first', 403);
  memberIndex(dir,user,code);
  requireThat(name === PACK_NAME || name === 'week.pdf' || /^\d+\.webp$/.test(name) && validPage(parseInt(name)), 'Unknown resource', 404);
}
function asset(dir,user,code,name) {
  authorizeAsset(dir,user,code,name);
  return fs.readFileSync(path.join(process.cwd(), 'classroom/week3', name));
}
module.exports = {
  dispatch, pollRoom, projectActivity,
  PACK_NAME, PACK_ETAG, authorizeAsset,
  asset
};
