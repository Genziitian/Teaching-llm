const {
  test
} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  dispatch,
  asset
} = require('../classroom/rooms.cjs');
function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-tests-'));
  t.after(() => fs.rmSync(dir, {
    recursive: true,
    force: true
  }));
  const teacher = {
    id: 't',
    name: 'Teacher',
    canTeach: true
  };
  const student = {
    id: 's',
    name: 'Student',
    canTeach: false
  };
  const peer = {
    id: 'p',
    name: 'Peer',
    canTeach: false
  };
  const {
    code
  } = dispatch(dir, teacher, '', {
    type: 'create'
  });
  const run = (user, action) => dispatch(dir, user, code, action);
  return {
    dir,
    code,
    teacher,
    student,
    peer,
    run
  };
}
test('room identity protects assets, controls and old teacher privileges', t => {
  const {
    dir,
    code,
    teacher,
    student,
    run
  } = setup(t);
  assert.throws(() => dispatch(dir, student, '', {
    type: 'create'
  }), {
    status: 403
  });
  for (const key of ['', code]) assert.throws(() => asset(dir, student, key, 'week.pdf'), {
    status: 403
  });
  run(student, {
    type: 'join'
  });
  assert.ok(asset(dir, student, code, '9.webp').length);
  assert.throws(() => asset(dir, student, code, '167.webp'));
  assert.throws(() => run(student, {
    type: 'navigate',
    page: 2,
    mode: 'Notes'
  }), {
    status: 403
  });
  assert.throws(() => run({
    ...teacher,
    canTeach: false
  }, {
    type: 'ask',
    text: 'test'
  }), {
    status: 403
  });
});
test('all boards persist teacher and permitted student ink, reject stale writes and honor revoke', t => {
  const {
    run,
    teacher,
    student,
    peer
  } = setup(t);
  for (const user of [student, peer]) run(user, {
    type: 'join'
  });
  for (const mode of ['Notes', 'Graph', 'Area model', 'Whiteboard']) {
    const page = 11;
    run(teacher, {
      type: 'navigate',
      page,
      mode
    });
    const mark = {
      type: 'stroke',
      tool: 'Pen',
      id: 's1',
      page,
      mode,
      points: [[.1, .7]],
      color: '#228899'
    };
    assert.throws(() => run(student, mark), {
      status: 403
    });
    run(teacher, {
      type: 'grant',
      id: student.id,
      allow: true
    });
    run(teacher, {
      ...mark,
      id: 't1'
    });
    run(student, mark);
    run(student, mark);
    const key = mode + '-' + page;
    assert.equal(run(peer).ink[key].length, 2);
    assert.throws(() => run(peer, mark), {
      status: 403
    });
    assert.throws(() => run(student, {
      ...mark,
      page: 10
    }), {
      status: 409
    });
    assert.equal(run(student, {
      ...mark,
      type: 'erase',
      id: 't1'
    }).ink[key].length, 2);
    assert.equal(run(student, {
      ...mark,
      type: 'erase'
    }).ink[key].length, 1);
    run(teacher, {
      type: 'grant',
      id: student.id,
      allow: false
    });
    assert.throws(() => run(student, mark), {
      status: 403
    });
  }
});
test('question submission, visibility, closing, doubts and independent room state', t => {
  const {
    run,
    teacher,
    student,
    peer,
    dir
  } = setup(t);
  for (const user of [student, peer]) run(user, {
    type: 'join'
  });
  const q = run(teacher, {
    type: 'ask',
    text: 'Vertex?'
  }).quiz;
  run(student, {
    type: 'answer',
    id: q.id,
    text: '(0,0)'
  });
  assert.equal(run(teacher).quiz.answers.s, '(0,0)');
  assert.equal(run(student).quiz.mine, '(0,0)');
  assert.equal(run(peer).quiz.answers, undefined);
  run(teacher, {
    type: 'close'
  });
  assert.throws(() => run(student, {
    type: 'answer',
    id: q.id,
    text: '1'
  }));
  const d = run(student, {
    type: 'doubt',
    text: 'Why?',
    page: 11
  }).doubts[0];
  run(peer, {
    type: 'vote',
    id: d.id
  });
  run(peer, {
    type: 'vote',
    id: d.id
  });
  assert.equal(run(teacher, {
    type: 'reply',
    id: d.id,
    text: 'By symmetry'
  }).doubts[0].votes.length, 1);
  const fresh = dispatch(dir, teacher, '', {
    type: 'create'
  });
  assert.equal(fresh.doubts.length, 0);
  assert.throws(() => dispatch(dir, student, fresh.code, null), {
    status: 403
  });
});
test('each graph or area page restores its own teaching state', t => {
  const {
    run,
    teacher
  } = setup(t);
  const go = (page, mode) => run(teacher, {
    type: 'navigate',
    page,
    mode
  });
  go(9, 'Graph');
  run(teacher, {
    type: 'graph',
    a: -2,
    h: 2,
    k: 3
  });
  assert.equal(go(10, 'Graph').graph.h, 0);
  go(10, 'Area model');
  run(teacher, {
    type: 'step',
    step: 3
  });
  assert.equal(go(9, 'Graph').graph.h, 2);
  assert.equal(go(10, 'Area model').step, 3);
});
test('Next API uses authenticated server identity, including for original PDF', async t => {
  const ts = require('typescript'),
    vm = require('node:vm');
  const {
    NextResponse,
    NextRequest
  } = require('next/server');
  let session = null;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-api-'));
  t.after(() => fs.rmSync(dir, {
    recursive: true,
    force: true
  }));
  const exports = {};
  const deps = {
    'next/server': {
      NextResponse
    },
    '@/lib/auth': {
      getSession: async () => session,
      isAdminOrManager: r => ['ADMIN', 'MODERATOR', 'MANAGER'].includes(r)
    },
    'node:path': path,
    '../../../../classroom/rooms.cjs': require('../classroom/rooms.cjs')
  };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/app/api/lesson-studio/route.ts', 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText, {
    exports,
    process: {
      env: {
        LESSON_ROOM_DIR: dir
      },
      cwd: process.cwd
    },
    require: k => deps[k],
    Response,
    Uint8Array
  });
  async function call(method, query = '', action, headers) {
    return exports[method](new NextRequest('http://localhost/api/lesson-studio?' + query, {
      method, headers,
      body: action && JSON.stringify(action)
    }));
  }
  assert.equal((await call('GET')).status, 401);
  session = {
    userId: 's',
    name: 'Student',
    role: 'STUDENT'
  };
  assert.equal((await call('POST', '', {
    type: 'create',
    canTeach: true
  })).status, 403);
  session = {
    userId: 't',
    name: 'Teacher',
    role: 'ADMIN'
  };
  const {
    code
  } = await (await call('POST', '', {
    type: 'create'
  })).json();
  session = {
    userId: 's',
    name: 'Student',
    role: 'STUDENT'
  };
  const conditionalPack = { 'if-none-match':require('../classroom/rooms.cjs').PACK_ETAG };
  const packPath = 'room='+code+'&asset=slides-v1.pack';
  assert.equal((await call('GET', packPath, undefined, conditionalPack)).status,403);
  assert.equal((await call('GET', 'room='+code+'&version=0')).status,403);
  assert.equal((await call('GET', 'room=' + code + '&asset=week.pdf')).status, 403);
  const joinActivity=await call('POST','room='+code+'&view=activity',{type:'join'});
  assert.equal(joinActivity.status,200);
  const joinedActivity=await joinActivity.json();
  assert.equal(joinedActivity.view,'activity');
  assert.equal(joinedActivity.ink,undefined);
  assert.equal((await (await call('GET','room='+code+'&view=activity')).json()).studentCount,1);
  assert.deepEqual((await (await call('GET','room='+code+'&view=activity&updates=1&version=0')).json()).inkChanges,{});
  assert.equal((await call('GET', packPath, undefined, conditionalPack)).status,304);
  assert.equal((await call('GET', 'room='+code+'&version=1')).status,204);
  assert.equal((await call('GET', 'room='+code+'&version=0')).status,200);
  const incremental=await (await call('GET','room='+code+'&version=0&updates=1')).json();
  assert.equal(incremental.baseVersion,0);
  assert.equal(incremental.changes.members.s,'Student');
  const idle = await call('GET','room='+code+'&updates=1&version=1&wait=0.002');
  assert.equal(idle.status,204);
  assert.equal((await idle.arrayBuffer()).byteLength,0);
  const pack=await call('GET', packPath);
  assert.equal(pack.headers.get('content-type'),'application/octet-stream');
  assert.equal(pack.headers.get('etag'),conditionalPack['if-none-match']);
  assert.match(pack.headers.get('cache-control'),/private.*immutable/);
  assert.equal(pack.headers.get('vary'),'Cookie, Authorization');
  assert.equal((await pack.arrayBuffer()).byteLength,6748122);
  assert.equal((await call('GET', 'room=' + code + '&asset=9.webp')).headers.get('Content-Type'), 'image/webp');
});

test('pencil and stroke width persist, older clients get defaults, redo checks the pen grant', t => {
  const {run, teacher, student} = setup(t)
  run(student, {type:'join'})
  run(teacher, {type:'grant', id:student.id, allow:true})
  const stroke = {type:'stroke', tool:'Pencil', width:1.5, page:9, mode:'Notes', color:'#223344', points:[[0.2,0.4]], id:'pencil'}
  const ink = action => run(student, action).ink['Notes-9']
  assert.equal(ink(stroke)[0].width, 1.5)
  for (const width of [null, '4', 0, 0.49, 65, Infinity]) {
    assert.throws(() => ink({...stroke, id:'bad-width', width}), {status:400})
  }
  assert.equal(ink({...stroke, type:'erase'}).length, 0)
  assert.equal(ink(stroke).length, 1)
  assert.equal(ink(stroke).length, 1)
  for (const [tool, expected] of Object.entries({Pen:4, Pencil:2, Highlighter:23, Line:4})) {
    const saved = ink({...stroke, id:tool, tool, width:undefined}).at(-1)
    assert.equal(saved.width, expected)
  }
  ink({...stroke, type:'erase'})
  run(teacher, {type:'grant', id:student.id, allow:false})
  assert.throws(() => ink(stroke), {status:403})
})

test('versioned slide pack has a valid index and all 166 exact original pages', () => {
  const dir = path.resolve('classroom/week3')
  const { PACK_NAME, PACK_ETAG } = require('../classroom/rooms.cjs')
  const pack = fs.readFileSync(path.join(dir, PACK_NAME))
  assert.equal('"'+require('node:crypto').createHash('sha256').update(pack).digest('hex')+'"',PACK_ETAG)
  assert.equal(pack.toString('ascii',0,8),'W03PACK1')
  assert.equal(pack.readUInt32LE(8),166)
  let next = 12 + 166 * 8
  for (let i=0; i<166; i++) {
    const entry=12+i*8, pos=pack.readUInt32LE(entry), len=pack.readUInt32LE(entry+4)
    assert.equal(pos,next)
    assert.deepEqual(pack.subarray(pos,pos+len),fs.readFileSync(path.join(dir,(i+1)+'.webp')))
    next+=len
  }
  assert.equal(next,pack.length)
})

test('question and doubt retries are idempotent per participant', t => {
  const {run, teacher, student, peer} = setup(t)
  const ask = {type:'ask',text:'Where is the vertex?',clientRequestId:'retry-1'}
  const first = run(teacher,ask)
  assert.equal(run(teacher,ask).version,first.version)
  run(teacher,{type:'close'})
  run(teacher,{...ask,clientRequestId:'next'})
  assert.equal(run(teacher,ask).quiz.id,run(teacher).quiz.id)
  const doubt={type:'doubt',page:9,text:'How?',clientRequestId:'retry-1'}
  for (const u of [student,peer]) run(u,{type:'join'})
  run(student,doubt)
  assert.equal(run(student,doubt).doubts.length,1)
  assert.equal(run(peer,doubt).doubts.length,2)
  assert.throws(()=>run(student,ask),{status:403})
})

test('idle authorized polls reuse the persisted room index without reading the whole room', t => {
  const {dir,code,student,run} = setup(t)
  const joined=run(student,{type:'join'})
  const reads=t.mock.method(fs,'readFileSync')
  for(let i=0;i<10;i++) assert.equal(dispatch(dir,student,code,null,String(joined.version)),null)
  assert.equal(reads.mock.callCount(),0)
})

test('long poll wakes on a permitted write, returns private deltas and supports timeout and abort', async t => {
  const {dir,code,teacher,student,peer,run} = setup(t);
  const {pollRoom} = require('../classroom/rooms.cjs');
  run(student,{type:'join'});
  const start=run(teacher).version;
  const poll=(version,options={})=>pollRoom(dir,student,code,String(version),{updates:true,...options});
  const pending=poll(start,{wait:15});
  const {quiz}=run(teacher,{type:'ask',text:'Find the vertex.'});
  const delta=await pending;
  assert.equal(delta.baseVersion,start);
  assert.equal(delta.changes.quiz.id,quiz.id);
  assert.equal(delta.changes.quiz.answers,undefined);
  const mark={type:'stroke',tool:'Pen',id:'stroke-a',page:9,mode:'Notes',points:[[0,0]],color:'#123456'};
  run(teacher,mark);
  const ink=await poll(delta.version);
  assert.deepEqual(Object.keys(ink.changes),[]);
  assert.equal(ink.inkChanges['Notes-9'].added[0].id,'stroke-a');
  run(teacher,{...mark,type:'erase'});
  const erased=await poll(ink.version);
  assert.deepEqual(erased.inkChanges['Notes-9'],{removed:['stroke-a'],added:[]});
  assert.equal(await poll(erased.version,{wait:.01}),null);
  const ac=new AbortController();
  const aborted=poll(erased.version,{wait:15,signal:ac.signal});
  ac.abort();
  assert.equal(await aborted,null);
  await assert.rejects(pollRoom(dir,peer,code,String(erased.version),{wait:15}),{status:403});
  assert.equal((await poll(-1)).code,code);
});

test('clients outside journal history recover with their own full snapshot', async t => {
  const {dir,code,teacher,student,run}=setup(t);
  const {pollRoom}=require('../classroom/rooms.cjs');
  const joined=run(student,{type:'join'});
  for(let i=0;i<130;i++) run(teacher,{type:'step',step:i%4});
  const full=await pollRoom(dir,student,code,String(joined.version),{updates:true});
  assert.equal(full.code,code);
  assert.equal(full.me,student.id);
  assert.equal(full.teacher,false);
});

test('student activity projection omits participants, ink and graph state from full and incremental reads', async t => {
  const {dir,code,teacher,student,peer,run} = setup(t)
  const {projectActivity,pollRoom} = require('../classroom/rooms.cjs')
  run(student,{type:'join'})
  run(peer,{type:'join'})
  const q = run(teacher,{type:'ask',text:'Factor x²−1.'}).quiz
  run(peer,{type:'answer',id:q.id,text:'private peer answer'})
  run(student,{type:'answer',id:q.id,text:'my answer'})
  const d = run(peer,{type:'doubt',text:'Why factor?',page:7}).doubts[0]
  run(peer,{type:'vote',id:d.id}); run(student,{type:'vote',id:d.id})
  run(teacher,{type:'grant',id:peer.id,allow:true})
  const lean=projectActivity(run(student),student)
  assert.equal(lean.studentCount,2)
  assert.deepEqual(lean.members,{})
  assert.deepEqual(lean.pens,{s:false})
  assert.equal(lean.doubts[0].voteCount,2)
  assert.deepEqual(lean.doubts[0].votes,[student.id])
  assert.equal(lean.doubts[0].name,'Student')
  assert.equal(lean.quiz.mine,'my answer')
  assert.equal(lean.quiz.count,2)
  assert.doesNotMatch(JSON.stringify(lean),/boardSettings|"ink"|private peer answer|Peer|authorId/)
  const waiting=pollRoom(dir,student,code,String(lean.version),{updates:true,wait:.02,activity:true})
  run(teacher,{type:'stroke',tool:'Pen',id:'private-stroke',page:9,mode:'Notes',points:[[.238,.123]],color:'#123456'})
  const delta=projectActivity(await waiting,student)
  assert.deepEqual(delta.inkChanges,{})
  assert.doesNotMatch(JSON.stringify(delta),/points|private-stroke|\.238/)
  assert.equal(projectActivity(run(teacher),teacher).ink['Notes-9'].length,1)
})
