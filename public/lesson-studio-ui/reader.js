import { savedBook, forgetBook } from './device.js';
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.hash.slice(1)),
  owner = params.get('copy');
try {
  const book = owner && (await savedBook(owner));
  if (!book) throw Error('This copy is unavailable. Join a room online and download the week first.');
  const pages = await (await fetch('./pages.json')).json();
  $('page').replaceChildren(...pages.map(p => new Option(p.page + ' · ' + p.title, p.page)));
  $('page').value = Math.min(166, Math.max(1, Number(params.get('page')) || 1));
  const key = () => 'lesson-reader:' + owner + ':' + $('page').value;
  function show() {
    const n = Number($('page').value);
    $('slide').src = book.page(n);
    $('slide').alt = 'Page ' + n + ' · ' + pages[n - 1].title;
    $('previous').disabled = n === 1;
    $('forward').disabled = n === 166;
    $('note').value = localStorage.getItem(key()) || '';
  }
  $('page').onchange = show;
  for (const [id, delta] of [['previous', -1], ['forward', 1]]) $(id).onclick = () => {
    $('page').value = Number($('page').value) + delta;
    show();
  };
  $('note').oninput = () => localStorage.setItem(key(), $('note').value);
  $('removeCopy').onclick = async () => {
    if (!confirm('Remove the full offline book from this browser? Your private study notes will stay saved.')) return;
    await forgetBook(owner);
    location.reload();
  };
  $('notice').textContent = 'All 166 pages are available offline. Bookmark this reader to reopen it.';
  $('reader').hidden = false;
  show();
} catch (e) {
  $('notice').textContent = e.message;
}
