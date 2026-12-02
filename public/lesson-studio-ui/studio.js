import { W, H, background, stroke, loadSlide } from './render.js';
import { setupPractice } from './practice.js';
import { savedBook, installBook, pagedBook } from './device.js';
import { makePdf } from './pdf.js';
const $ = id => document.getElementById(id);
const endpoint = '/api/lesson-studio',
  params = new URLSearchParams(location.search);
const token = params.get('demo') || '',
  scope = 'studio:' + token + ':';
const pages = await (await fetch('./pages.json')).json();
const modes = ['Notes', 'Graph', 'Area model', 'Whiteboard'],
  tools = ['Pen', 'Pencil', 'Highlighter', 'Line', 'Eraser'];
const cards = [['What is the axis of symmetry of ax² + bx + c?', 'x = −b/(2a), for a ≠ 0.'], ['How do you find the range of an upward-opening parabola?', 'Find the vertex height k. The range is [k, ∞).'], ['A parabola has roots 2 and 6. Where is its axis?', 'At their midpoint, x = 4.'], ['What completes x² + 6x to make a square?', 'Add 9. Half of 6 is 3, and 3² = 9.'], ['What does a negative discriminant tell you?', 'A real-coefficient quadratic has no real roots.'], ['How do you calculate the slope of a chord?', 'Divide the change in y by the change in x between its two endpoints.']];
let room,
  code = sessionStorage.getItem(scope + 'room') || '',
  tool = 'Pen',
  color = '#155a9a',
  pending = null,
  pointer = null,
  img = null,
  slideUrl = '',
  timer = null;
let bookmarks = [],
  deck = [],
  flipped = false,
  lastMarkup = '',
  rosterKey = '',
  quizKey = '',
  loading = false;
const ctx = $('board').getContext('2d');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
const status = s => {
  $('status').textContent = s;
};
let localBook,
  roomToEnter,
  installing = false,
  fullBook = false,
  activityOnly = false;
const remoteAsset = n => endpoint + '?' + new URLSearchParams({
  room: code,
  asset: n,
  ...(token ? {
    demo: token
  } : {})
});
const asset = name => /^\d+\.webp$/.test(name) ? localBook.page(parseInt(name)) : remoteAsset(name);
async function api(action, updateVersion) {
  const res = await fetch(endpoint + '?' + new URLSearchParams({
    room: code,
    ...(activityOnly || action?.type === 'join' ? {
      view: 'activity'
    } : {}),
    ...(updateVersion === undefined ? {} : {
      version: String(updateVersion),
      updates: '1',
      wait: '15'
    }),
    ...(token ? {
      demo: token
    } : {})
  }), {
    method: action ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    },
    body: action ? JSON.stringify(action) : undefined,
    cache: 'no-store'
  });
  if (res.status === 204) return null;
  const json = await res.json();
  if (!res.ok) throw Object.assign(Error(json.error || 'Class unavailable'), {
    status: res.status
  });
  return json;
}
async function enter(next) {
  if (room) {
    apply(next);
    return;
  }
  roomToEnter = next;
  code = next.code;
  sessionStorage.setItem(scope + 'room', code);
  $('lobby').hidden = true;
  $('install').hidden = false;
  $('activitiesOnly').hidden = next.teacher;
  try {
    localBook = await savedBook(next.me);
    fullBook = Boolean(localBook);
    const previous = sessionStorage.getItem(scope + code + ':mode');
    if (previous || fullBook) {
      activityOnly = previous === 'activity';
      await finishEnter();
    } else status('Choose a class mode');
  } catch {
    status('Join now is available');
  }
}
async function finishEnter() {
  sessionStorage.setItem(scope + code + ':mode', activityOnly ? 'activity' : 'board');
  if (!localBook) localBook = pagedBook(roomToEnter.me, remoteAsset);
  if (!activityOnly && roomToEnter.view === 'activity') roomToEnter = await api();
  if (activityOnly && roomToEnter.view !== 'activity') roomToEnter = await api();
  $('install').hidden = true;
  apply({
    ...roomToEnter,
    ink: roomToEnter.ink || {}
  });
  $('readerLink').href = './reader.html#' + new URLSearchParams({
    copy: room.me,
    page: String(room.page)
  });
  restoreDrafts();
}
async function openClass(onlyActivity) {
  try {
    activityOnly = onlyActivity;
    await finishEnter();
  } catch (e) {
    status(e.message);
  }
}
$('joinNow').onclick = () => openClass(false);
$('activitiesOnly').onclick = () => openClass(true);
$('showBoard').onclick = async () => {
  activityOnly = false;
  try {
    apply(await api());
    sessionStorage.setItem(scope + code + ':mode', 'board');
    render();
  } catch (e) {
    activityOnly = true;
    status(e.message);
  }
};
async function downloadWeek() {
  if (installing) return;
  installing = true;
  $('getBook').disabled = $('saveWeek').disabled = true;
  const progressLabel = room ? $('saveWeek') : $('installStatus');
  try {
    localBook = await installBook(roomToEnter.me, remoteAsset('slides-v1.pack'), progress => progressLabel.textContent = 'Saving ' + progress + '%');
    await navigator.serviceWorker.register('./sw.js', {
      scope: './'
    });
    await navigator.serviceWorker.ready;
    fullBook = true;
    if (!room) await finishEnter();else render();
    status('Week saved on this device');
  } catch (e) {
    progressLabel.textContent = 'Retry download';
    status(e.message);
  } finally {
    installing = false;
    $('getBook').disabled = $('saveWeek').disabled = false;
  }
}
$('getBook').onclick = downloadWeek;
$('saveWeek').onclick = downloadWeek;
function apply(next) {
  if (room && next.code === room.code && next.version < room.version) return;
  const entering = !room;
  if (room && (room.page !== next.page || room.mode !== next.mode || !next.teacher && !next.pens[next.me])) cancelInk();
  room = next;
  room.ink ||= {};
  code = room.code;
  sessionStorage.setItem(scope + 'room', code);
  if (entering) {
    setupPractice(pages, asset, text => send({
      type: 'ask',
      text
    }), () => room.teacher);
    bookmarks = JSON.parse(localStorage.getItem(key('marks')) || '[]');
    deck = JSON.parse(localStorage.getItem(key('deck')) || 'null') || cards.map((_, i) => i);
    $('lobby').hidden = true;
    $('studio').hidden = false;
  }
  render();
  status('Connected');
}
function key(s) {
  return scope + room.code + ':' + room.me + ':' + s;
}
async function send(action) {
  try {
    await enter(await api(action));
    return true;
  } catch (e) {
    status(e.message);
    return false;
  }
}
const btn = (label, fn) => {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = fn;
  return b;
};
$('pages').replaceChildren(...pages.map(p => new Option(p.page + ' · ' + p.title, p.page)));
for (const mode of modes) $('modes').append(btn(mode, () => navigate(room.page, mode)));
for (const t of tools) $('tools').append(btn(t, () => {
  tool = t;
  render();
}));
const widths = {
  Pen: 4,
  Pencil: 2,
  Highlighter: 23,
  Line: 4
};
const redoStacks = new Map();
const inkBeingSaved = new Map();
const redoKey = () => room.code + ':' + room.mode + ':' + room.page;
const redoStack = () => {
  if (!redoStacks.has(redoKey())) redoStacks.set(redoKey(), []);
  return redoStacks.get(redoKey());
};
const picker = $('inkColor');
const widthControl = $('inkWidth');
picker.oninput = () => setColour(picker.value);
function setColour(value) {
  color = picker.value = value;
  for (const swatch of $('swatches').children) {
    swatch.setAttribute('aria-pressed', swatch.dataset.value === color);
  }
}
const swatches = {
  Blue: '#155a9a',
  Graphite: '#273632',
  Red: '#bc4338',
  Green: '#16785b',
  Violet: '#7645a4',
  Amber: '#c38716'
};
for (const [name, value] of Object.entries(swatches)) {
  const swatch = btn('', () => setColour(value));
  swatch.dataset.value = value;
  swatch.className = 'swatch';
  swatch.style.setProperty('--ink', value);
  swatch.setAttribute('aria-label', name + ' ink');
  $('swatches').append(swatch);
}
setColour(color);
widthControl.oninput = () => {
  widths[tool] = Number(widthControl.value);
  $('widthValue').textContent = widths[tool];
};
$('undo').onclick = async () => {
  const saved = currentInk().filter(s => s.by === room.me).at(-1);
  const stack = redoStack();
  if (saved && (await send({
    type: 'erase',
    id: saved.id,
    page: room.page,
    mode: room.mode
  }))) {
    stack.push(saved);
    render();
  }
};
$('redo').onclick = async () => {
  const stack = redoStack(),
    saved = stack.pop();
  if (!saved) return;
  if (!(await send({
    ...saved,
    type: 'stroke',
    page: room.page,
    mode: room.mode
  }))) stack.push(saved);
  render();
};
function navigate(page, mode) {
  if (page >= 1 && page <= 166) send({
    type: 'navigate',
    page,
    mode
  });
}
$('pages').onchange = e => navigate(+e.target.value, 'Notes');
$('prev').onclick = () => navigate(room.page - 1, 'Notes');
$('next').onclick = () => navigate(room.page + 1, 'Notes');
$('star').onclick = () => send({
  type: 'star',
  page: room.page
});
$('bookmark').onclick = () => {
  bookmarks = bookmarks.includes(room.page) ? bookmarks.filter(n => n !== room.page) : [...bookmarks, room.page];
  localStorage.setItem(key('marks'), JSON.stringify(bookmarks));
  render();
};
for (const v of ['a', 'h', 'k']) {
  const label = document.createElement('label'),
    input = document.createElement('input');
  label.textContent = v;
  input.type = 'range';
  input.id = 'range-' + v;
  input.min = v === 'a' ? -3 : -4;
  input.max = v === 'a' ? 3 : 4;
  input.step = 1;
  input.oninput = () => {
    const g = {
      ...room.graph,
      [v]: +input.value
    };
    if (!g.a) g.a = 1;
    paint({
      ...room,
      graph: g
    });
  };
  input.onchange = () => send({
    type: 'graph',
    ...room.graph,
    [v]: v === 'a' ? +input.value || 1 : +input.value
  });
  label.append(input);
  $('graphSettings').append(label);
}
function stopPlay() {
  clearInterval(timer);
  timer = null;
  $('play').textContent = 'Play demonstration';
}
$('play').onclick = async () => {
  if (timer) {
    stopPlay();
    return;
  }
  if (room.step === 3) await send({
    type: 'step',
    step: 0
  });
  $('play').textContent = 'Pause';
  timer = setInterval(async () => {
    if (room.mode !== 'Area model' || room.step === 3 || !(await send({
      type: 'step',
      step: room.step + 1
    }))) stopPlay();
  }, 1400);
};
$('backStep').onclick = () => {
  stopPlay();
  send({
    type: 'step',
    step: room.step - 1
  });
};
$('nextStep').onclick = () => {
  stopPlay();
  send({
    type: 'step',
    step: room.step + 1
  });
};
$('zoom').onchange = event => {
  $('board').style.width = Number(event.target.value) * 100 + '%';
};
$('focus').onclick = () => {
  const active = document.body.classList.toggle('focus');
  $('focus').textContent = active ? 'Close focus' : 'Focus board';
  $('focus').setAttribute('aria-pressed', String(active));
  window.scrollTo(0, 0);
};
const failedStrokes = new Map();
function persistInk() {
  const actions = new Map([...failedStrokes, ...inkBeingSaved]);
  localStorage.setItem(key('inkDrafts'), JSON.stringify([...actions.values()]));
}
async function saveStroke(action) {
  try {
    apply(await api(action));
    failedStrokes.delete(action.id);
  } catch (error) {
    status(error.message);
    if (!error.status || error.status >= 500 || error.status === 429) failedStrokes.set(action.id, action);else failedStrokes.delete(action.id);
  } finally {
    inkBeingSaved.delete(action.id);
    persistInk();
    $('retryInk').hidden = !failedStrokes.size;
    paint();
  }
}
$('retryInk').onclick = async () => {
  for (const action of failedStrokes.values()) {
    if (room.page === action.page && room.mode === action.mode && writable()) await saveStroke(action);
  }
  if (failedStrokes.size) status('Return to the original board with pen access to retry.');
};
function currentInk() {
  return room.ink[room.mode + '-' + room.page] || [];
}
function paint(state = room) {
  if (!state || activityOnly) return;
  background(ctx, state.mode, state, img);
  for (const s of currentInk()) stroke(ctx, s);
  for (const draft of inkBeingSaved.values()) {
    if (draft.page === room.page && draft.mode === room.mode && !currentInk().some(s => s.id === draft.id)) stroke(ctx, draft);
  }
  if (pending) stroke(ctx, pending);
}
function cancelInk() {
  pending = null;
  pointer = null;
}
function coords(e) {
  const b = $('board').getBoundingClientRect();
  return [Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (e.clientY - b.top) / b.height))];
}
function hits(s, p) {
  const pts = s.points;
  return pts.some((a, i) => {
    const b = pts[i + 1] || a,
      dx = (b[0] - a[0]) * W,
      dy = (b[1] - a[1]) * H,
      x = (p[0] - a[0]) * W,
      y = (p[1] - a[1]) * H,
      t = Math.max(0, Math.min(1, (x * dx + y * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - t * dx, y - t * dy) < 16;
  });
}
const writable = () => room.teacher || room.pens[room.me];
$('board').onpointerdown = e => {
  if (!writable() || pointer !== null || e.button !== 0) return;
  if ($('stylusOnly').checked && e.pointerType === 'touch') return;
  const p = coords(e);
  if (tool === 'Eraser') {
    const s = currentInk().slice().reverse().find(s => (room.teacher || s.by === room.me) && hits(s, p));
    if (s) send({
      type: 'erase',
      id: s.id,
      page: room.page,
      mode: room.mode
    });
    return;
  }
  pointer = e.pointerId;
  $('board').setPointerCapture(pointer);
  pending = {
    id: crypto.randomUUID(),
    tool,
    color,
    width: widths[tool],
    points: [p]
  };
  paint();
};
$('board').onpointermove = e => {
  if (!pending || pointer !== e.pointerId) return;
  if (pending.tool === 'Line') pending.points[1] = coords(e);else {
    const samples = e.getCoalescedEvents?.() || [];
    for (const sample of samples.length ? samples : [e]) {
      if (pending.points.length >= 5999) break;
      pending.points.push(coords(sample));
    }
  }
  paint();
};
$('board').onpointercancel = () => {
  cancelInk();
  paint();
};
$('board').onpointerup = e => {
  if (!pending || pointer !== e.pointerId) return;
  const s = pending;
  cancelInk();
  const action = {
    type: 'stroke',
    ...s,
    page: room.page,
    mode: room.mode
  };
  inkBeingSaved.set(s.id, action);
  persistInk();
  redoStack().length = 0;
  saveStroke(action);
};
function render() {
  const teacher = room.teacher,
    can = writable();
  $('invite').hidden = !teacher;
  $('code').textContent = (teacher ? 'Teacher' : 'Student') + ' · Room ' + code;
  $('readerLink').href = './reader.html#' + new URLSearchParams({
    copy: room.me,
    page: String(room.page)
  });
  $('pages').value = room.page;
  $('pages').disabled = !teacher;
  $('prev').disabled = !teacher || room.page === 1;
  $('next').disabled = !teacher || room.page === 166;
  $('star').hidden = !teacher;
  $('star').textContent = room.stars.includes(room.page) ? 'Unmark important' : 'Mark important';
  $('bookmark').textContent = bookmarks.includes(room.page) ? 'Remove bookmark' : 'Bookmark';
  for (const b of $('modes').children) {
    b.disabled = !teacher;
    b.setAttribute('aria-pressed', b.textContent === room.mode);
  }
  for (const b of $('tools').children) {
    b.disabled = !can;
    if (tools.includes(b.textContent)) b.setAttribute('aria-pressed', b.textContent === tool);
  }
  for (const b of $('swatches').children) b.disabled = !can;
  picker.disabled = !can;
  widthControl.disabled = !can || tool === 'Eraser';
  widthControl.value = widths[tool] || 4;
  $('widthValue').textContent = widthControl.value;
  $('redo').disabled = !can || !redoStack().length;
  $('undo').disabled = !can || !currentInk().some(s => s.by === room.me);
  $('stylusOnly').disabled = !can;
  $('board').style.touchAction = can ? 'none' : 'pan-y';
  $('inkStatus').textContent = can ? 'Pen enabled · write with a stylus, touch or mouse' : 'Following the teacher · ask for the pen to write';
  const url = room.page + '.webp';
  $('boardPanel').hidden = activityOnly;
  $('showBoard').hidden = !activityOnly;
  $('readerLink').hidden = !fullBook;
  $('saveWeek').hidden = fullBook;
  $('activityPage').hidden = !activityOnly;
  $('activityPage').textContent = 'Following class activities · page ' + room.page + ' · ' + room.mode;
  document.querySelectorAll('#studio > details').forEach(panel => panel.hidden = activityOnly);
  $('export').closest('section').hidden = activityOnly;
  if (!activityOnly && room.mode === 'Notes' && url !== slideUrl) {
    slideUrl = url;
    img = null;
    Promise.resolve(asset(url)).then(loadSlide).then(image => {
      if (slideUrl === url) {
        img = image;
        paint();
      }
    }).catch(e => {
      slideUrl = '';
      status(e.message);
    });
  }
  paint();
  $('graphSettings').hidden = room.mode !== 'Graph';
  for (const v of ['a', 'h', 'k']) {
    const el = $('range-' + v);
    if (document.activeElement !== el) el.value = room.graph?.[v] ?? 0;
    el.disabled = !teacher;
  }
  $('areaSettings').hidden = room.mode !== 'Area model';
  if (room.mode !== 'Area model') stopPlay();
  $('backStep').disabled = !teacher || room.step === 0;
  $('nextStep').disabled = !teacher || room.step === 3;
  $('play').disabled = !teacher;
  $('stepLabel').textContent = 'Step ' + (room.step + 1) + ' of 4';
  const roster = JSON.stringify([room.members, room.pens, teacher]);
  if (rosterKey !== roster) {
    rosterKey = roster;
    $('roster').replaceChildren();
    if (teacher) for (const [id, name] of Object.entries(room.members)) {
      const line = document.createElement('div');
      line.className = 'item';
      line.append(name, btn(room.pens[id] ? 'Revoke pen' : 'Allow pen', () => send({
        type: 'grant',
        id,
        allow: !room.pens[id]
      })));
      $('roster').append(line);
    }
  }
  const q = room.quiz,
    qk = JSON.stringify(q);
  if (qk !== quizKey) {
    quizKey = qk;
    $('quiz').replaceChildren();
    const prompt = document.createElement('p');
    prompt.textContent = q ? q.prompt : 'No open question.';
    $('quiz').append(prompt);
    if (q) {
      const info = document.createElement('small');
      info.textContent = (q.closed ? 'Closed' : 'Open') + ' · ' + q.count + ' answered' + (q.mine ? ' · Your answer: ' + q.mine : '');
      $('quiz').append(info);
      if (teacher) {
        for (const [id, text] of Object.entries(q.answers)) {
          const d = document.createElement('div');
          d.textContent = room.members[id] + ' · ' + text;
          $('quiz').append(d);
        }
        if (!q.closed) $('quiz').append(btn('Close question', () => send({
          type: 'close'
        })));
      }
    }
  }
  $('question').hidden = !teacher || q && !q.closed;
  $('answer').hidden = teacher || !q || q.closed;
  $('doubt').hidden = teacher;
  const markup = JSON.stringify(room.doubts);
  if (lastMarkup !== markup) {
    lastMarkup = markup;
    const focused = document.activeElement;
    const saved = focused?.name === 'reply' ? {
      id: focused.dataset.id,
      value: focused.value
    } : null;
    $('doubts').innerHTML = room.doubts.map(d => '<article class="item"><small>Page ' + d.page + ' · ' + esc(d.name) + '</small><p>' + esc(d.text) + '</p>' + (d.reply ? '<b>Teacher</b> ' + esc(d.reply) : '') + (teacher ? '<form data-id="' + d.id + '"><label>Teacher reply<input data-id="' + d.id + '" name="reply" required maxlength="500"></label><button>Reply</button></form>' : '<button data-vote="' + d.id + '">Me too · ' + (d.voteCount ?? d.votes.length) + '</button>') + '</article>').join('');
    if (teacher) {
      for (const input of $('doubts').querySelectorAll('input[name=reply]')) {
        input.value = drafts()['reply-' + input.dataset.id]?.text || '';
      }
    }
    if (saved) {
      const el = $('doubts').querySelector('input[data-id="' + saved.id + '"]');
      if (el) {
        el.value = saved.value;
        el.focus();
      }
    }
  }
  renderCard();
}
$('doubts').onclick = e => {
  if (e.target.dataset.vote) send({
    type: 'vote',
    id: e.target.dataset.vote
  });
};
$('doubts').oninput = e => {
  const input = e.target;
  if (input.name !== 'reply') return;
  const id = 'reply-' + input.dataset.id,
    data = drafts(),
    text = input.value.trim();
  if (text) data[id] = {
    type: 'reply',
    id: input.dataset.id,
    text
  };else delete data[id];
  localStorage.setItem(key('drafts'), JSON.stringify(data));
};
$('doubts').onsubmit = async e => {
  e.preventDefault();
  await sendDraft('reply-' + e.target.dataset.id);
};
const formTypes = {
  question: 'ask',
  answer: 'answer',
  doubt: 'doubt'
};
const sendingForms = new Set();
function drafts() {
  return JSON.parse(localStorage.getItem(key('drafts')) || '{}');
}
function captureDraft(id) {
  const data = drafts(),
    text = $(id).elements.text.value.trim();
  const current = data[id];
  if (!text) delete data[id];else if (!current || current.text !== text) data[id] = {
    type: formTypes[id],
    text,
    page: current?.page || room.page,
    id: current?.id || room.quiz?.id,
    clientRequestId: current?.clientRequestId || crypto.randomUUID()
  };
  localStorage.setItem(key('drafts'), JSON.stringify(data));
}
function restoreDrafts() {
  const data = drafts();
  for (const id of Object.keys(formTypes)) $(id).elements.text.value = data[id]?.text || '';
  for (const action of JSON.parse(localStorage.getItem(key('inkDrafts')) || '[]')) failedStrokes.set(action.id, action);
  $('retryInk').hidden = !failedStrokes.size;
}
async function sendDraft(id) {
  if (sendingForms.has(id)) return false;
  const data = drafts(),
    draft = data[id];
  if (!draft) return true;
  sendingForms.add(id);
  try {
    if (!(await send(draft))) return false;
    const fresh = drafts();
    if (fresh[id]?.text === draft.text) {
      delete fresh[id];
      if (id.startsWith('reply-')) {
        const input = $('doubts').querySelector('input[data-id="' + draft.id + '"]');
        if (input) input.value = '';
      } else $(id).reset();
    }
    localStorage.setItem(key('drafts'), JSON.stringify(fresh));
    return true;
  } finally {
    sendingForms.delete(id);
  }
}
for (const id of Object.keys(formTypes)) {
  $(id).elements.text.oninput = () => captureDraft(id);
  $(id).onsubmit = async e => {
    e.preventDefault();
    captureDraft(id);
    await sendDraft(id);
  };
}
function renderCard() {
  const i = deck[0];
  $('card').textContent = i === undefined ? 'You have reviewed all six cards.' : cards[i][flipped ? 1 : 0];
  $('cardNo').textContent = deck.length + ' remaining';
  $('flip').disabled = !deck.length;
  $('flip').textContent = flipped ? 'Show prompt' : 'Show answer';
  $('again').textContent = deck.length ? 'Review again' : 'Restart deck';
  $('known').disabled = !deck.length;
}
$('flip').onclick = () => {
  flipped = !flipped;
  renderCard();
};
for (const id of ['again', 'known']) $(id).onclick = () => {
  if (!deck.length) deck = cards.map((_, i) => i);else {
    const i = deck.shift();
    if (id === 'again') deck.push(i);
  }
  flipped = false;
  localStorage.setItem(key('deck'), JSON.stringify(deck));
  renderCard();
};
function download(blob, name) {
  const href = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 60000);
}
$('export').onclick = async () => {
  const pack = $('pack').value,
    el = $('exportStatus'),
    snapshot = room;
  $('export').disabled = true;
  try {
    if (pack === 'full') {
      el.textContent = 'Preparing original PDF…';
      const res = await fetch(asset('week.pdf'));
      if (!res.ok) throw Error('Download unavailable');
      download(await res.blob(), 'Maths1-Week03.pdf');
      el.textContent = '166 pages downloaded.';
      return;
    }
    const list = pack === 'board' ? Object.keys(snapshot.ink).filter(k => snapshot.ink[k].length) : (pack === 'important' ? snapshot.stars : pack === 'personal' ? bookmarks : pages.filter(p => pack === 'solutions' ? p.kind.startsWith('ANSWER') : p.kind.startsWith('QUESTION') || p.kind.startsWith('WORKING SPACE')).map(p => p.page)).slice().sort((a, b) => a - b).map(n => 'Notes-' + n);
    if (!list.length) {
      el.textContent = {
        important: 'Mark pages important first.',
        personal: 'Bookmark pages first.',
        board: 'Write on a board first.'
      }[pack];
      return;
    }
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d'),
      bytes = [];
    for (const [i, key] of list.entries()) {
      const [mode, n] = key.split('-');
      el.textContent = 'Preparing page ' + (i + 1) + ' of ' + list.length;
      background(c, mode, {
        ...snapshot,
        ...snapshot.boardSettings?.[key]
      }, mode === 'Notes' ? await loadSlide(await asset(n + '.webp')) : null);
      if (pack === 'board') for (const s of snapshot.ink[key]) stroke(c, s);
      const blob = await new Promise(resolve => cv.toBlob(resolve, 'image/jpeg', .92));
      bytes.push(new Uint8Array(await blob.arrayBuffer()));
    }
    download(makePdf(bytes), 'Week03-' + pack + '.pdf');
    el.textContent = list.length + ' pages downloaded.';
  } catch (e) {
    el.textContent = e.message;
  } finally {
    $('export').disabled = false;
  }
};
function exitRoom() {
  sessionStorage.removeItem(scope + 'room');
  sessionStorage.removeItem(scope + code + ':mode');
  location.reload();
}
function pendingCount() {
  return Object.keys(drafts()).length + failedStrokes.size + inkBeingSaved.size + sendingForms.size;
}
$('leave').onclick = () => {
  if (!pendingCount()) {
    exitRoom();
    return;
  }
  $('savePanel').hidden = false;
  $('draftNotice').textContent = pendingCount() + ' pending items. Send them now or keep a device copy for this room.';
  $('savePanel').scrollIntoView({
    block: 'center'
  });
};
$('sendSaved').onclick = async () => {
  for (const id of Object.keys(drafts())) await sendDraft(id);
  await $('retryInk').onclick();
  const count = pendingCount();
  if (!count) {
    exitRoom();
    return;
  }
  $('draftNotice').textContent = count + ' pending. ' + $('status').textContent + ' Drafts remain on this device.';
};
$('keepSaved').onclick = exitRoom;
$('stay').onclick = () => {
  $('savePanel').hidden = true;
};
const inviteCode = params.get('room')?.toUpperCase();
if (/^[A-F0-9]{12}$/.test(inviteCode || '')) {
  $('join').elements.code.value = inviteCode;
  if (inviteCode !== code) code = '';
}
$('invite').onclick = async () => {
  const url = token ? new URL('./index.html?demo=student&room=' + code, location.href) : new URL('/lesson-studio?room=' + code, location.origin);
  const invitation = 'Maths 1 · Week 3 | Room ' + code + ' | ' + url.href;
  try {
    await navigator.clipboard.writeText(invitation);
    status('Class invite copied');
  } catch {
    window.prompt('Copy class invite', invitation);
  }
};
$('create').onclick = () => send({
  type: 'create'
});
$('join').onsubmit = async e => {
  e.preventDefault();
  code = e.target.code.value.trim().toUpperCase();
  await send({
    type: 'join'
  });
};
try {
  if (code) {
    activityOnly = sessionStorage.getItem(scope + code + ':mode') === 'activity';
    try {
      await enter(await api());
    } catch {
      code = '';
      sessionStorage.removeItem(scope + 'room');
    }
  }
  if (!room && !roomToEnter) {
    const info = await api();
    $('create').hidden = !info.canTeach;
    status(info.name);
  }
} catch (e) {
  status(e.message);
}
function mergeUpdate(update) {
  if (!activityOnly && update?.view === 'activity') return;
  if (!update || update.version <= room.version) return;
  if (update.baseVersion === undefined) {
    if (!activityOnly && update.view === 'activity') return;
    apply(update);
    return;
  }
  if (update.baseVersion !== room.version) return;
  const ink = {
    ...room.ink
  };
  for (const [board, patch] of Object.entries(update.inkChanges || {})) {
    const removed = new Set(patch.removed);
    ink[board] = [...(ink[board] || []).filter(s => !removed.has(s.id)), ...patch.added];
  }
  apply({
    ...room,
    ...update.changes,
    ink,
    version: update.version
  });
}
window.addEventListener('offline', () => status('Reconnecting…'));
async function followClass() {
  let delay = 500;
  try {
    if (room) {
      const update = await api(null, room.version);
      mergeUpdate(update);
      if (!failedStrokes.size) status('Connected');
      delay = 120;
    }
  } catch {
    status('Reconnecting…');
    delay = 1500;
  }
  setTimeout(followClass, delay);
}
followClass();
