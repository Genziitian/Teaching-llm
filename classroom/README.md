# Week 3 Lesson Studio

Open **Lesson Studio** under **Learn** on the website. A teacher starts a room and shares its 12-character code. Students join on the website or through **Academics → Lesson Studio** in the Flutter app. In the local preview, open the teacher and student links in separate tabs. Preview identities and room data are separate from signed-in website accounts.

Run the local preview from the project root with `node scripts/lesson-studio-preview.cjs`. Open http://127.0.0.1:4178. The preview binds to loopback. The same room engine runs behind the signed-in Next API.

## How students enter

The teacher can copy an invite from the web room or share its code. A student signs in and opens the invite or enters the code in Lesson Studio on web or Android. Room membership and pen permission are checked by the server. A room code currently serves as the admission credential for any signed-in account, so a forwarded code can admit another account. A course-bound production rollout should check enrolment on every join and support a teacher closing admission.

| Situation | Available option | Network behaviour |
|---|---|---|
| Class has started | Join now | Load the current page and save it for repeat views. The book has 166 pages. A learner who sees three pages only needs those three page images. |
| Poor connection or limited data | Questions & doubts only | Show the current page number, question, responses and doubts. The server omits board ink, slide images and the class roster. The student can open the board when invited to write. |
| Commuting or preparing before class | Save the whole week | Save and verify a 6,748,122-byte edition once for that account and device. Page turns then read local bytes. The original 32,699,055-byte PDF is an optional separate web export. |
| Connection drops | Continue reading and drafting | Saved pages can be used on the device. The full offline reader includes every page and private page notes. A live answer still needs an open question and a server acknowledgement. |
| Leaving class | Sync and leave, or keep drafts | Web drafts and unsent ink are scoped to the account and room. A student can keep a draft for a later rejoin. The server rechecks the original question and current pen permission. |
| A new device or storage cleared | Join instantly or save again | Offline copies are local to the browser profile or app installation. Class state remains with the room. |
| Many students join at once | Pick instant join or activity-only | Initial download traffic depends on the mode. A hundred simultaneous full-pack downloads transfer about 675 MB. A hundred downloads of the original PDF would transfer about 3.27 GB. |

Once connected, a client can wait up to 15 seconds for a change. Incremental updates carry the changed stroke or activity. A stale client can request a full snapshot. Per-user filtering keeps individual answers with the teacher and the submitting student.

For a hosted pilot, deliver immutable lesson editions from object storage through a CDN with short-lived authorised URLs. Keep classroom writes and pen permissions in the application service. Separating file delivery this way would protect the server from a rush at the start of a batch. The local prototype currently serves assets from the application process. Add shared room storage and cross-instance notifications before horizontal scaling. A previously saved offline copy remains on a learner's device after access changes, as with a downloaded PDF.

## A five-minute class rehearsal

1. Start on page 9. Circle the vertex formula with the pen, change colour and highlight the range condition.
2. Open **Graph** and vary h. Ask the class to predict the new axis. Students submit individually and only the teacher sees everyone’s answers.
3. Allow one student's pen. Have them draw the symmetry axis with **Line**, then revoke permission and hand the pen to another student. The class follows the same page and board.
4. Open **Area model**. Stop after the two strips appear. Ask what fills the missing corner, then advance one step to reveal 9.
5. On page 34, have students predict which bus fare maximises revenue. Play the 17-second model in the video section and pause at the peak.
6. Mark a page important, bookmark another, and download both packs. Class board exports include saved ink. The worksheet contains questions and working space. The separate answer key contains the corresponding worked solutions.

## 25 practical teaching ideas for this course

**Available in the prototype**

1. **Predict a translation.** Students move h in the private graph lab, then explain which part of vertex form controls horizontal position.
2. **Find a vertex without plotting.** Students enter both coordinates before checking their prediction against a graph.
3. **Compare maximum and minimum.** Flip the sign of a on the shared graph. Ask students which part of the range statement must change.
4. **Teach symmetry with a ruler.** Give one student the line tool to draw the axis. A second student uses a different colour to mark a mirrored point.
5. **Hand over a worked example.** The teacher writes the first line, grants one student's pen for the substitution and takes the pen back for discussion.
6. **Keep two solutions side by side.** Use the whiteboard to compare factoring and completing the square while keeping the source page intact.
7. **Reveal a geometric proof in stages.** Pause the area model before the corner appears and ask students to calculate its area.
8. **Show a real optimisation trade-off.** Scrub the Chennai bus clip to compare ticket revenue before and after the maximum.
9. **Run a private short-answer check.** Send a question to everyone. Discuss contrasting answers without projecting student names.
10. **Teach from any of 34 book questions.** Select a question from the practice bank and send its exact prompt to the class.
11. **Delay the solution.** Students attempt the selected book question and reveal the corresponding worked page when ready.
12. **Ask a doubt in context.** Attach a question to the current page so the teacher knows which example prompted it.
13. **Prioritise a shared doubt.** Students tap Me too. The teacher can address a common issue once and leave a written reply.
14. **Revisit difficult recall cards.** Flip to check the reasoning, return a difficult card to the queue, and retire a mastered card.
15. **Publish exam priorities for a batch.** Star selected pages during a live lesson to create an important-pages PDF.
16. **Take the annotated board home.** Download the source page or graph together with the working actually used in that class.
17. **Print a practice-only packet.** Give learners the 34 questions with working pages and distribute the worked key separately.
18. **Build a personal revision packet.** Bookmark pages during class and download only those pages afterward.

**Further ideas for a pilot**

19. **First incorrect step.** Present a solution to x² = 8x that divides by x. Ask students to tap the first unsafe line and recover the lost root.
20. **Drag roots onto the axis.** Students place the two intercepts of a factored quadratic and receive separate feedback on each root.
21. **Compare two methods anonymously.** Let the teacher choose, anonymise and project two submitted workings, then invite the class to compare effort and assumptions.
22. **Confidence before reveal.** Ask for both an answer and confidence. A confident wrong answer signals a misconception worth discussing immediately.
23. **Doubt anchored to an exact mark.** Let a student circle one symbol and attach a private question that the teacher can later publish with permission.
24. **Branch after a class check.** When many students miss the discriminant sign, offer the teacher a targeted follow-up with three graphs and one repeated root.
25. **A spaced exit ticket.** After class, resurface two previously missed concepts with fresh coefficients and let the teacher compare next-day reasoning.

## Checks and deployment

Run `node --test tests/lesson-studio.test.cjs` for room and API tests. The browser test in `scripts/test-lesson-studio-browser.cjs` uses a fresh teacher and two students. Its header lists environment overrides for Playwright, Chrome and Python with pypdf.

The prototype uses a single Node process and atomic room files. Configure LESSON_ROOM_DIR on persistent storage for a hosted pilot. A multi-instance service needs shared transactional storage. A signed-in user with a valid room code can join. Course enrolment enforcement, production load testing, a real class on physical styluses, and deployment are separate pilot checks. The original 166-page PDF retains its text and links. Generated packs preserve the visible pages and handwriting as page images.

## Validation evidence

- The browser regression exercises one teacher and two independent students, phone-width layout, each writing surface, simulated pen and touch, permission revocation during a stroke, private graph practice, the 34-question bank, doubts, replies, card review, and video playback and seeking.
- Chrome reopened the saved reader without connectivity, navigated to page 166, and retained a personal note after reload. A pending doubt was sent successfully before leaving. Activity-only participation fetched zero slide images. Instant join reused a previously opened page.
- All six PDF options were opened by an independent PDF parser. The original matched the uploaded bytes. The worksheet contained 68 pages and the answer key 34. The test checked the presence of ink in the exported board images.
- A local single-process room-service check delivered a 40-point stroke to 100 of 100 waiting fixture students. Each update was 673 bytes in this scenario. That measurement excludes HTTP, database authentication, network latency and device rendering. Idle polls time out with HTTP 204 and an empty body.
- Teacher and student actions were exercised with the Flutter UI on an Android tablet emulator at 1920 × 1200. A physical pen and a deployed, authenticated class still need a pilot.

For native checks, run `flutter test --no-pub test/lesson_studio_test.dart` from `flutter_app`. The Android tablet emulator was also disconnected from the classroom backend. After restarting the Flutter runtime, the saved reader opened, displayed page 2 and restored a private note after leaving and reopening.
