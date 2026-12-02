export const revision = 'slides-v1';
const digest = 'd0ed5e4daefb62f9a31a3f3ec663d5a17a6354586b43b6b6cd1eb593ad664695';
const size = 6748122;
const uri = owner => new URL('./saved/' + encodeURIComponent(owner) + '/' + revision, location.href).href;
const store = () => caches.open('lesson-studio-device-v1');
async function unpack(blob) {
  if (blob.size !== size) throw Error('Incomplete lesson download. Please retry.');
  const bytes = await blob.arrayBuffer();
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
  if (hash !== digest) throw Error('The lesson failed its integrity check. Please download it again.');
  const data = new DataView(bytes);
  if (new TextDecoder().decode(bytes.slice(0, 8)) !== 'W03PACK1' || data.getUint32(8, true) !== 166) throw Error('Unsupported lesson version.');
  const urls = new Map();
  return {
    page(number) {
      if (!Number.isInteger(number) || number < 1 || number > 166) throw Error('Unknown lesson page');
      const i = 12 + 8 * (number - 1),
        start = data.getUint32(i, true),
        length = data.getUint32(i + 4, true);
      if (!urls.has(number)) urls.set(number, URL.createObjectURL(blob.slice(start, start + length, 'image/webp')));
      return urls.get(number);
    }
  };
}
export async function savedBook(owner) {
  const cache = await store(),
    res = await cache.match(uri(owner));
  if (!res) return null;
  try {
    return await unpack(await res.blob());
  } catch {
    await cache.delete(uri(owner));
    return null;
  }
}
export async function installBook(owner, url, onProgress) {
  const cache = await store(),
    response = await fetch(url, {
      cache: 'no-store'
    });
  if (!response.ok) throw Error('Could not download the lesson. Check your connection and room access.');
  const chunks = [],
    reader = response.body.getReader();
  let count = 0;
  while (true) {
    const {
      done,
      value
    } = await reader.read();
    if (done) break;
    chunks.push(value);
    count += value.byteLength;
    onProgress(Math.min(100, Math.floor(count * 100 / size)));
  }
  const blob = new Blob(chunks),
    book = await unpack(blob);
  await cache.put(uri(owner), new Response(blob));
  return book;
}
export async function forgetBook(owner) {
  await (await store()).delete(uri(owner));
}

// Keep individual pages account- and edition-scoped. This also coalesces two
// simultaneous requests for the same slide while a class is moving quickly.
export function pagedBook(owner, remote) {
  const pending = new Map();
  async function read(number) {
    const key = uri(owner) + '/page/' + number;
    let cache;
    try {
      cache = await store();
    } catch {}
    let response = cache && (await cache.match(key));
    if (!response) {
      response = await fetch(remote(number + '.webp'), {
        cache: 'no-store'
      });
      if (!response.ok) throw Error('Page unavailable. Reconnect to load it for the first time.');
      if (cache) {
        try {
          await cache.put(key, response.clone());
        } catch {}
      }
    }
    return URL.createObjectURL(await response.blob());
  }
  return {
    page(number) {
      if (!pending.has(number)) pending.set(number, read(number).catch(error => {
        pending.delete(number);
        throw error;
      }));
      return pending.get(number);
    }
  };
}
