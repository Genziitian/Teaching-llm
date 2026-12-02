// Runs an isolated preview server and removes its test rooms afterward. Set PLAYWRIGHT_PATH,
// CHROME_PATH, or PDF_PYTHON when using dependencies outside your normal PATH.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync, spawn } = require('node:child_process')
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const port = Number(process.env.QA_PORT || 4197)
const preview = process.env.STUDIO_URL || ('http://127.0.0.1:'+port)
const button = (p, name) => p.getByRole('button', {name, exact: true})
const files = fs.mkdtempSync(path.join(os.tmpdir(), 'lesson-studio-pdfs-'))

async function draw(p, tool, x, y, pointer = 'mouse', tap = false) {
  await button(p, tool).click()
  const board = p.locator('#board')
  await board.scrollIntoViewIfNeeded()
  const b = await board.boundingBox()
  const a = { x: b.x + x * b.width, y: b.y + y * b.height }
  const z = { x: a.x + (tap ? 0 : b.width * .09), y: a.y + (tap ? 0 : b.height * .045) }
  const cd = await p.context().newCDPSession(p)
  try {
    if (pointer === 'touch') {
      await cd.send('Input.dispatchTouchEvent', {type:'touchStart',touchPoints:[a]})
      await cd.send('Input.dispatchTouchEvent', {type:'touchMove',touchPoints:[z]})
      await cd.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]})
    } else {
      await cd.send('Input.dispatchMouseEvent', {type:'mousePressed',...a,button:'left',buttons:1,clickCount:1,pointerType:pointer})
      await cd.send('Input.dispatchMouseEvent', {type:'mouseMoved',...z,buttons:1,pointerType:pointer})
      await cd.send('Input.dispatchMouseEvent', {type:'mouseReleased',...z,button:'left',buttons:0,clickCount:1,pointerType:pointer})
    }
  } finally {await cd.detach()}
}

async function tryClass(browser) {
 const errors = []
 async function open(identity, options = {}) {
   const ctx = await browser.newContext({viewport:{width:1280,height:900}, ...options})
   const page = await ctx.newPage()
   page.on('pageerror',e=>errors.push(identity+' '+e.message))
   page.setDefaultTimeout(8000)
   await page.goto(preview+'/lesson-studio-ui/index.html?demo='+identity)
   return page
 }
 const [teacher,student,peer]=await Promise.all([open('teacher'),open('student',{viewport:{width:390,height:844},hasTouch:true,isMobile:true}),open('peer')])
 const teacherAssets=[],peerAssets=[]
 for(const [page,seen] of [[teacher,teacherAssets],[peer,peerAssets]])page.on('request',req=>{const asset=new URL(req.url()).searchParams.get('asset');if(asset)seen.push(asset)})
 await teacher.locator('#create').click()
 await teacher.locator('#joinNow').click()
 await teacher.locator('#studio').waitFor()
 const code=(await teacher.locator('#code').textContent()).split(' ').at(-1)
 assert.match(code,/^[0-9A-F]{12}$/)
 async function state(){
   return (await teacher.request.get(preview+'/api/lesson-studio?demo=teacher&room='+code)).json()
 }
 async function until(test, message) {
   const start=Date.now()
   do {if(await test())return;await new Promise(r=>setTimeout(r,100))}while(Date.now()-start<8000)
   throw Error(message)
 }
 async function ink(mode,n) {
   await until(async()=>((await state()).ink[mode+'-9']||[]).length===n,'Wrong ink count on '+mode+'; expected '+n)
 }
 for(const p of [student,peer]){
   assert.equal(await p.locator('#create').isVisible(),false)
   await p.locator('#join input').fill(code)
   await p.locator('#join button').click()
   await p.locator(p===peer?'#activitiesOnly':'#getBook').click()
   await p.locator('#studio').waitFor()
 }
 assert.equal(await peer.locator('#boardPanel').isVisible(),false)
 await peer.locator('#doubt input').fill('Can we revisit the vertex?')
 await peer.locator('#doubt button').click()
 await until(async()=>(await state()).doubts.some(d=>d.text==='Can we revisit the vertex?'),'Activity-only doubt failed')
 assert.equal(peerAssets.length,0)
 await peer.locator('#showBoard').click()
 await peer.locator('#boardPanel').waitFor()
 await until(async()=>peerAssets.includes('9.webp'),'Switching to live board did not load its page')
 console.log('PASS participation-only mode sends doubts without fetching slides or the full pack')
 assert.equal(await button(student,'Pen').isDisabled(),true)
 assert.equal(await student.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true)
 assert.equal(await teacher.locator('#pages option').count(),166)
 await teacher.locator('#next').click()
 await until(async()=>await student.locator('#pages').inputValue()==='10','Student did not follow next page')
 await teacher.locator('#prev').click()
 await until(async()=>await student.locator('#pages').inputValue()==='9','Student did not follow previous page')
 await teacher.locator('#star').click()
 await student.locator('#bookmark').click()
 assert.equal(teacherAssets.filter(a=>a==='9.webp').length,1)
 assert.ok(!teacherAssets.includes('slides-v1.pack'))
 console.log('PASS instant join, previously visited pages reused, no mandatory full download')

 for (const mode of ['Notes','Graph','Area model','Whiteboard']) {
   await button(teacher,mode).click()
   await until(async()=>await button(student,mode).getAttribute('aria-pressed')==='true','Board not synchronized')
   for(const [i,tool] of ['Pen','Highlighter','Line'].entries()){
     await draw(teacher,tool,.18+i*.16,.32+i*.11,'pen')
     await ink(mode,i+1)
   }
   await draw(teacher,'Eraser',.5,.54,'pen',true);await ink(mode,2)
   await button(teacher,'Undo my stroke').click();await ink(mode,1)
   const [teacherInk]=(await state()).ink[mode+'-9'];assert.equal(teacherInk.tool,'Pen')
   if(mode==='Graph'){
     for(const [key,value] of [['a',-2],['h',2],['k',-1]]){
       await teacher.locator('#range-'+key).fill(String(value))
       await until(async()=>await student.locator('#range-'+key).inputValue()===String(value),'Graph did not sync '+key)
     }
   }
   if(mode==='Area model'){
     await teacher.locator('#nextStep').click()
     await until(async()=>await student.locator('#stepLabel').textContent()==='Step 2 of 4','Next step not synchronized')
     await teacher.locator('#backStep').click()
     await until(async()=>await student.locator('#stepLabel').textContent()==='Step 1 of 4','Previous step not synchronized')
     await teacher.locator('#play').click()
     await until(async()=>await student.locator('#stepLabel').textContent()==='Step 4 of 4','Playback did not reach final step')
   }
   console.log('PASS '+mode+' pen, highlighter, straight line, eraser and undo')
 }
 async function grant(name,allow){
   const row=teacher.locator('#roster .item').filter({hasText:name})
   await row.getByRole('button',{name:allow?'Allow pen':'Revoke pen'}).click()
 }
 await grant('Asha',true)
 await until(async()=>await button(student,'Pen').isEnabled(),'Asha grant failed')
 assert.equal(await button(peer,'Pen').isDisabled(),true)
 await draw(student,'Pen',.5,.7,'touch');await ink('Whiteboard',2)
 await grant('Asha',false)
 await until(async()=>await button(student,'Pen').isDisabled(),'Asha revocation failed')
 await grant('Kabir',true)
 await until(async()=>await button(peer,'Pen').isEnabled(),'Kabir grant failed')
 await draw(peer,'Line',.6,.35);await ink('Whiteboard',3)
 await grant('Kabir',false)
 // Disconnect one learner while the teacher changes boards. Reconnect without refreshing.
 await peer.context().setOffline(true)
 await until(async()=>await peer.locator('#status').textContent()==='Reconnecting…','Missing offline status')
 await button(teacher,'Graph').click()
 await peer.context().setOffline(false)
 await until(async()=>await button(peer,'Graph').getAttribute('aria-pressed')==='true','Did not catch up after reconnect')
 await button(teacher,'Whiteboard').click()
 // Revoke a pen while the student has an unfinished stroke.
 await grant('Asha',true)
 await until(async()=>await button(student,'Pen').isEnabled(),'Pen unavailable')
 await button(student,'Pen').click()
 await student.locator('#board').scrollIntoViewIfNeeded()
 const rect=await student.locator('#board').boundingBox()
 await student.mouse.move(rect.x+rect.width*.4,rect.y+rect.height*.5)
 await student.mouse.down()
 await student.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.53)
 await grant('Asha',false)
 await until(async()=>await button(student,'Pen').isDisabled(),'Mid-stroke revoke failed')
 await student.mouse.up()
 await ink('Whiteboard',3)
 await teacher.reload()
 await teacher.locator('#studio').waitFor()
 assert.equal((await state()).ink['Whiteboard-9'].length,3)
 console.log('PASS individual pen grants, revocation, touch drawing and refresh')

 await teacher.locator('#question input').fill('Where is the vertex?')
 await teacher.locator('#question button').click()
 for(const [p,text] of [[student,'(2, 1)'],[peer,'(2, −1)']]){
   await p.locator('#answer input').fill(text);await p.locator('#answer button').click()
 }
 await until(async()=>(await teacher.locator('#quiz').innerText()).includes('2 answered'),'Answers missing')
 const answers=await teacher.locator('#quiz').innerText()
 assert.ok(answers.includes('Asha · (2, 1)') && answers.includes('Kabir · (2, −1)'))
 assert.ok(!(await student.locator('#quiz').innerText()).includes('Kabir'))
 await button(teacher,'Close question').click();await student.locator('#answer').waitFor({state:'hidden'})
 await student.locator('#doubt input').fill('Why is the vertex on this axis?')
 await student.locator('#doubt button').click()
 await peer.locator('article').filter({hasText:'Why is the vertex'}).locator('[data-vote]').click()
 await teacher.locator('#doubts article').filter({hasText:'Why is the vertex'}).locator('input').fill('Reflection fixes the turning point.')
 await teacher.locator('#doubts article').filter({hasText:'Why is the vertex'}).locator('form button').click()
 await until(async()=>(await student.locator('#doubts').innerText()).includes('Reflection fixes the turning point.'),'Reply missing')
 assert.match(await student.locator('#doubts').innerText(),/Page 9/)
 console.log('PASS live responses, close question, doubt, vote and reply')

 const front=await student.locator('#card').textContent()
 await student.locator('#flip').click()
 assert.notEqual(await student.locator('#card').textContent(),front)
 await student.locator('#again').click()
 for(let i=0;i<6;i++)await student.locator('#known').click()
 assert.equal(await student.locator('#known').isDisabled(),true)
 await student.reload();await student.locator('#studio').waitFor()
 assert.equal(await student.locator('#known').isDisabled(),true)
 await student.locator('#again').click()
 assert.equal(await student.locator('#cardNo').textContent(),'6 remaining')
 assert.equal(await peer.locator('#bookmark').textContent(),'Bookmark')
 console.log('PASS recall, review and independent saved progress')

 // Compare the actual page-9 pixels when navigating away, editing page 10 and returning.
 await button(teacher,'Graph').click()
 await until(async()=>await teacher.locator('#range-h').inputValue()==='2','First graph state missing')
 const firstGraph=await teacher.locator('#board').evaluate(c=>c.toDataURL())
 await teacher.locator('#pages').selectOption('10')
 await button(teacher,'Graph').click()
 await teacher.locator('#range-h').fill('-3')
 await until(async()=>(await state()).graph.h===-3,'Second graph setting missing')
 await teacher.locator('#pages').selectOption('9')
 await button(teacher,'Graph').click()
 await until(async()=>await teacher.locator('#board').evaluate(c=>c.toDataURL())===firstGraph,'Previous page graph pixels changed')
 if(process.env.STUDIO_SCREENSHOT){
   await teacher.setViewportSize({width:1350,height:1280})
   await teacher.evaluate(()=>window.scrollTo(0,0))
   await teacher.mouse.move(24,24)
   fs.mkdirSync(path.dirname(process.env.STUDIO_SCREENSHOT),{recursive:true})
   await teacher.screenshot({path:process.env.STUDIO_SCREENSHOT})
 }
 await student.getByText('Practice on your own',{exact:true}).click()
 await student.locator('#practice-h').fill('4')
 assert.equal(await student.locator('#value-h').textContent(),'4')
 assert.equal((await state()).graph.h,2)
 await student.locator('#challenge').click()
 for(const [x,y,correct] of [[0,0,false],[2,-1,true]]){
   await student.locator('#prediction input[name=x]').fill(String(x))
   await student.locator('#prediction input[name=y]').fill(String(y))
   await student.locator('#prediction button').click()
   assert.match(await student.locator('#result').textContent(),correct?/Correct/:/Try again/)
 }
 assert.equal(await student.locator('#practiceQuestion option').count(),34)
 await student.locator('#practiceQuestion').selectOption('109')
 await student.locator('#showWorking').click()
 await until(async()=>await student.locator('#worked').evaluate(img=>!img.hidden&&img.naturalWidth===1400),'Question 21 worked image missing')
 assert.equal(await student.locator('#worked').getAttribute('data-page'),'111')
 await student.locator('#showWorking').click()
 assert.equal(await student.locator('#worked').isVisible(),false)
 assert.equal(await student.locator('#practiceBroadcast').isVisible(),false)
 await teacher.getByText('Practice on your own',{exact:true}).click()
 await teacher.locator('#practiceQuestion').selectOption('109')
 const bookPrompt=await teacher.locator('#practicePrompt').textContent()
 await teacher.locator('#practiceBroadcast').click()
 await until(async()=>(await student.locator('#quiz').innerText()).includes(bookPrompt),'Broadcast question missing')
 await button(teacher,'Close question').click()
 console.log('PASS per-page graph pixels, independent graph lab, vertex feedback and worked-question broadcast')

 await student.locator('summary').filter({hasText:'Chennai bus'}).click()
 const video=student.locator('#bus')
 await video.evaluate(async v=>{v.muted=true;await v.play()})
 await until(async()=>await video.evaluate(v=>v.currentTime>.2 && !v.paused),'Video did not play')
 const duration=await video.evaluate(v=>{v.pause();v.currentTime=10;return v.duration})
 assert.ok(duration>=16&&duration<=18,'Unexpected demonstration duration '+duration)
 await until(async()=>await video.evaluate(v=>!v.seeking && Math.abs(v.currentTime-10)<.3),'Video seek failed')
 console.log('PASS video playback, pause and seek ('+duration+' seconds)')
 await student.locator('#leave').click()
 await student.locator('#lobby').waitFor()
 await student.locator('#join input').fill(code)
 await student.locator('#join button').click()
 await student.locator('#studio').waitFor()
 assert.equal(await student.locator('#bookmark').textContent(),'Remove bookmark')
 console.log('PASS leave/rejoin with saved bookmarks')

 const manifest=JSON.parse(fs.readFileSync(path.resolve('public/lesson-studio-ui/pages.json')))
 const counts={full:166, important:1,questions:manifest.filter(p=>/^(QUESTION|WORKING SPACE)/.test(p.kind)).length,solutions:manifest.filter(p=>p.kind.startsWith('ANSWER')).length,board:4,personal:1}
 for(const [pack,expected] of Object.entries(counts)){
   await student.locator('#pack').selectOption(pack)
   const [download]=await Promise.all([student.waitForEvent('download',{timeout:90000}),student.locator('#export').click()])
   const dest=path.join(files,pack+'.pdf')
   await download.saveAs(dest)
   const actual=Number(execFileSync(process.env.PDF_PYTHON||'python3',['-c','from pypdf import PdfReader; import sys; r=PdfReader(sys.argv[1], strict=True); print(len(r.pages))',dest],{encoding:'utf8'}).trim())
   assert.equal(actual,expected)
   if(pack==='board'){
     // Verify the pen mark survived composition into each downloaded board.
     execFileSync(process.env.PDF_PYTHON||'python3',['-c',[
       'from pypdf import PdfReader',
       'import sys',
       'for page in PdfReader(sys.argv[1]).pages:',
       ' image=page.images[0].image.convert("RGB")',
       ' cx,cy=int(image.width*.225),int(image.height*.3425)',
       ' pixels=image.crop((cx-6,cy-6,cx+7,cy+7)).getdata()',
       ' assert any(r<65 and b>110 and b>g+12 for r,g,b in pixels), "Missing pen stroke"'
     ].join('\n'),dest])
   }
   if(pack==='full')assert.ok(fs.readFileSync(dest).equals(fs.readFileSync('classroom/week3/week.pdf')))
   console.log('PASS '+pack+' PDF ('+actual+' pages)')
 }
 await teacher.locator('#pages').selectOption('10')
 await button(teacher,'Whiteboard').click()
 await button(teacher,'Pencil').click()
 await button(teacher,'Violet ink').click()
 await teacher.locator('#inkWidth').fill('7')
 await draw(teacher,'Pencil',.3,.35,'pen')
 const boardStrokes=async()=>((await state()).ink['Whiteboard-10']||[])
 await until(async()=>(await boardStrokes()).some(s=>s.tool==='Pencil' && s.width===7 && s.color==='#7645a4'),'Pencil colour or width missing')
 await teacher.locator('#undo').click()
 await until(async()=>(await boardStrokes()).length===0,'Undo failed')
 await teacher.locator('#redo').click()
 await until(async()=>(await boardStrokes()).length===1,'Redo failed')
 await teacher.locator('#inkColor').fill('#123456')
 await teacher.locator('#stylusOnly').check()
 await draw(teacher,'Pen',.35,.4,'touch')
 assert.equal((await boardStrokes()).length,1)
 await draw(teacher,'Pen',.35,.45,'pen')
 await until(async()=>(await boardStrokes()).some(s=>s.color==='#123456'),'Custom pen colour missing')
 await teacher.locator('#zoom').selectOption('2')
 assert.ok(await teacher.locator('#sheet').evaluate(el=>el.scrollWidth>el.clientWidth*1.9))
 await teacher.locator('#focus').click()
 assert.equal(await teacher.locator('body').evaluate(el=>el.classList.contains('focus')),true)
 await teacher.locator('#focus').click()
 console.log('PASS pencil, custom width, colour presets, custom colour, redo, touch rejection, zoom and board focus')
 const readerUrl=new URL(await student.locator('#readerLink').getAttribute('href'),student.url()).href
 await student.context().setOffline(true)
 const reader=await student.context().newPage()
 await reader.goto(readerUrl)
 await reader.locator('#reader').waitFor()
 await reader.locator('#page').selectOption('166')
 await until(async()=>await reader.locator('#slide').evaluate(i=>i.naturalWidth===1400),'Offline last page missing')
 await reader.locator('#note').fill('Check the discriminant before factoring.')
 await reader.reload()
 await reader.locator('#page').selectOption('166')
 assert.match(await reader.locator('#note').inputValue(),/discriminant/)
 await student.locator('#doubt input').fill('Offline doubt retained on device')
 await student.locator('#leave').click()
 await student.locator('#savePanel').waitFor()
 await student.context().setOffline(false)
 await student.locator('#sendSaved').click()
 await student.locator('#lobby').waitFor()
 assert.ok((await state()).doubts.some(d=>d.text==='Offline doubt retained on device'))
 console.log('PASS offline reader cold open, all 166 pages, offline personal notes and sync-before-exit')
 assert.deepEqual(errors,[])
}
;(async()=>{
 let server, browser
 try {
   if(!process.env.STUDIO_URL){
     server=spawn(process.execPath,['scripts/lesson-studio-preview.cjs'],{env:{...process.env,PORT:String(port),LESSON_PREVIEW_DIR:path.join(files,'rooms')},stdio:['ignore','pipe','inherit']})
     await new Promise((resolve,reject)=>{
       server.once('error',reject)
       server.once('exit',(code)=>reject(Error('Preview exited '+code)))
       server.stdout.once('data',resolve)
     })
   }
   browser=await chromium.launch({channel:process.env.CHROME_PATH?undefined:'chrome',executablePath:process.env.CHROME_PATH,headless:true})
   await tryClass(browser)
 }finally{
   await browser?.close()
   server?.kill()
   fs.rmSync(files,{recursive:true,force:true})
 }
})().catch(err=>{console.error(err);process.exitCode=1})
