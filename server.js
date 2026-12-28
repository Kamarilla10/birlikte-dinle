const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
app.use(express.static(__dirname + '/public'));
const spyRooms = require('./sahtekar')(io.of('/sahtekar'));
app.get('/durum', (req, res) => {
  const sum = (all, key) => ({ rooms: all.length, people: all.reduce((n, x) => n + x[key], 0) });
  res.json({ calar: sum([...rooms.values()], 'people'), sahtekar: sum(spyRooms(), 'count') });
});

const rooms = new Map();
const now = () => Date.now();
const pos = r => r.pos + (r.playing ? (now() - r.at) / 1000 : 0);
// Şarkı adları YouTube oEmbed'den alınır (anahtar ve kota gerektirmez)
const names = new Map();
async function fetchNames(r, done) {
  if (r.naming) return;
  r.naming = true;
  let missing;
  while ((missing = [...new Set(r.queue.filter(v => !names.has(v)))].slice(0, 8)).length) {
    await Promise.all(missing.map(async v => {
      let title = '';
      try {
        const res = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v), { signal: AbortSignal.timeout(5000) });
        if (res.ok) title = (await res.json()).title;
      } catch {}
      names.set(v, title);
    }));
    done();
  }
  r.naming = false;
}
const titlesOf = q => Object.fromEntries(q.filter(v => names.get(v)).map(v => [v, names.get(v)]));
const snap = r => ({ by: r.by || {}, loop: r.loop || 0, titles: titlesOf(r.queue), n: r.n, queue: r.queue, index: r.index, playing: r.playing, pos: pos(r), time: now(), people: r.people });

const list = () => [...rooms].map(([id, r]) => ({ id, name: r.name, locked: !!r.pass, people: r.people }));
const lobby = () => io.emit('rooms', list());

// Arama: YouTube Data API anahtarı Render'da YOUTUBE_API_KEY olarak girilir
const cache = new Map();
// Türkçe harfleri sadeleştirir: "Sözleri" -> "sozleri"
const plain = t => t.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
// Aramada yazılmadıkça gösterilmeyecek sürümler
const unwanted = ['lyrics?', 'sozleri', 'sozlu', 'remix', 'cover', 'karaoke', 'instrumental', 'slowed', 'reverb', 'sped up', 'speed up',
  'nightcore', '8d', 'bass ?boost(ed)?', 'akustik', 'acoustic', 'live', 'canli', 'konser', 'mix', 'teaser', 'reaction', '1 saat', '1 hour']
  .map(w => new RegExp('\\b(' + w + ')\\b'));
async function youtube(path, params) {
  const res = await fetch('https://www.googleapis.com/youtube/v3/' + path + '?' + new URLSearchParams({ ...params, key: process.env.YOUTUBE_API_KEY }));
  if (!res.ok) throw new Error(res.status);
  return (await res.json()).items;
}
async function search(q) {
  if (cache.has(q)) return cache.get(q);
  const found = (await youtube('search', { part: 'snippet', type: 'video', videoEmbeddable: 'true', videoCategoryId: '10', maxResults: '25', q }))
    .map(x => ({ id: x.id.videoId, title: x.snippet.title, by: x.snippet.channelTitle }));
  const asked = plain(q), words = asked.split(/\s+/);
  const clean = found.filter(x => !unwanted.some(w => w.test(plain(x.title)) && !w.test(asked)));
  // Yalnızca aranan kelimelerin hepsini içerenler dinlenmeye göre sıralanır, alakasız popüler şarkı öne geçmesin
  const match = clean.filter(x => words.every(w => plain(x.title + ' ' + x.by).includes(w)));
  const views = new Map();
  if (match.length > 1) {
    try {
      for (const v of await youtube('videos', { part: 'statistics', id: match.map(x => x.id).join(',') })) views.set(v.id, Number(v.statistics.viewCount) || 0);
    } catch {}
  }
  match.sort((x, y) => (views.get(y.id) || 0) - (views.get(x.id) || 0));
  const rest = clean.filter(x => !match.includes(x));
  const out = (clean.length ? [...match, ...rest] : found).slice(0, 8);
  if (cache.size >= 500) cache.clear();
  cache.set(q, out);
  return out;
}

io.on('connection', s => {
  let id, r, wrong = 0;
  const send = () => {
    const room = r, key = id, emit = () => io.to(key).emit('state', snap(room));
    emit();
    fetchNames(room, emit);
  };
  const jump = i => { r.n = (r.n || 0) + 1; r.index = i; r.pos = 0; r.at = now(); r.playing = true; };
  s.emit('rooms', list());

  s.on('create', (name, pass, done) => {
    if (typeof done !== 'function') return;
    name = String(name || '').trim().slice(0, 30);
    if (rooms.size >= 50) return done(null);
    if (!name) { // boştaki en küçük numara
      const used = new Set([...rooms.values()].map(x => x.name));
      let n = 1;
      while (used.has('Oda ' + n)) n++;
      name = 'Oda ' + n;
    }
    const key = Math.random().toString(36).slice(2, 10);
    rooms.set(key, { name, pass: String(pass || '').slice(0, 30), queue: [], index: 0, playing: false, pos: 0, at: now(), people: 0, empty: now() });
    lobby(); done(key);
  });
  s.on('join', (room, pass, done) => {
    if (r || typeof done !== 'function') return;
    const found = rooms.get(String(room));
    if (!found) return done('Bu oda artık yok. Yeni bir oda oluştur.');
    if (found.pass && found.pass !== pass) return done(++wrong > 5 ? 'Çok fazla yanlış deneme. Sayfayı yenile.' : 'Şifre yanlış.');
    if (wrong > 5) return done('Çok fazla yanlış deneme. Sayfayı yenile.');
    id = String(room); r = found; r.people++; s.join(id); done(null); s.emit('history', r.chat || []); send(); lobby();
  });
  let last = 0;
  s.on('search', async (q, done) => {
    if (!r || typeof done !== 'function') return;
    q = String(q || '').trim().toLowerCase().slice(0, 80);
    if (!process.env.YOUTUBE_API_KEY) return done({ error: 'Arama kapalı: API anahtarı girilmemiş.' });
    if (!q || now() - last < 2000) return done({ error: 'Biraz bekleyip tekrar dene.' });
    last = now();
    try { done({ items: await search(q) }); }
    catch (e) { done({ error: 'Arama yapılamadı (günlük sınır dolmuş ya da anahtar hatalı olabilir).' }); }
  });
  let said = 0;
  s.on('chat', (name, text) => {
    if (!r || now() - said < 700) return;
    name = String(name || '').trim().slice(0, 20);
    text = String(text || '').trim().slice(0, 300);
    if (!name || !text) return;
    said = now();
    const msg = { name, text, time: now() };
    r.chat = [...(r.chat || []), msg].slice(-50);
    io.to(id).emit('chat', msg);
  });
  let nick = '';
  s.on('nick', n => { nick = String(n || '').trim().slice(0, 20); });
  s.on('add', v => {
    if (!r) return;
    const ids = [].concat(v).filter(x => /^[\w-]{11}$/.test(x)).slice(0, 200 - r.queue.length);
    if (!ids.length) return;
    const first = r.queue.length, ended = !r.playing && r.index >= first;
    r.queue.push(...ids);
    r.by ||= {};
    for (const v of ids) r.by[v] = nick;
    if (first === 0 || ended) jump(first);
    send();
  });
  s.on('remove', (i, v) => {
    if (!r || !Number.isInteger(i) || r.queue[i] !== v || v === undefined) return;
    r.queue.splice(i, 1);
    if (i < r.index) r.index--;
    else if (i === r.index) {
      const was = r.playing;
      jump(i);
      r.playing = was && i < r.queue.length;
    }
    send();
  });
  s.on('clear', () => { if (!r) return; r.queue = []; r.index = 0; r.playing = false; r.pos = 0; r.at = now(); send(); });
  s.on('shuffle', () => {
    if (!r || !r.queue.length) return;
    // çalan şarkı en üste gelir, kalan hepsi karışır: hiçbir şarkı geride kalmaz
    const rest = [...r.queue], head = r.index < rest.length ? rest.splice(r.index, 1) : [];
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    r.queue = [...head, ...rest];
    if (head.length) r.index = 0; else jump(0);
    send();
  });
  s.on('move', (from, to, v) => {
    if (!r || !Number.isInteger(from) || !Number.isInteger(to)) return;
    if (v === undefined || r.queue[from] !== v || r.queue[to] === undefined) return send();
    r.queue.splice(to, 0, ...r.queue.splice(from, 1));
    if (r.index === from) r.index = to;
    else if (from < r.index && to >= r.index) r.index--;
    else if (from > r.index && to <= r.index) r.index++;
    send();
  });
  s.on('toggle', () => { if (!r || !r.queue[r.index]) return; r.pos = pos(r); r.at = now(); r.playing = !r.playing; send(); });
  s.on('seek', t => { if (!r || !Number.isFinite(t)) return; r.pos = Math.max(0, t); r.at = now(); send(); });
  s.on('jump', i => { if (r && Number.isInteger(i) && r.queue[i]) { jump(i); send(); } });
  // loop: 0 kapalı (biten şarkı silinir), 1 tüm sıra, 2 tek şarkı
  s.on('loop', () => { if (!r) return; r.loop = ((r.loop || 0) + 1) % 3; send(); });
  s.on('ended', (key, why) => {
    if (!r || key !== r.n + r.queue[r.index]) return;
    const i = r.index;
    if (!r.loop || why === 'error') {
      r.queue.splice(i, 1);
      if (r.loop && i >= r.queue.length) r.index = 0;
      if (r.queue[r.index]) jump(r.index);
      else { r.index = r.queue.length; r.playing = false; r.pos = 0; }
    } else if (r.loop === 2 && why !== 'next') jump(i);
    else jump((i + 1) % r.queue.length);
    send();
  });
  s.on('clock', done => { if (typeof done === 'function') done(now()); });
  s.on('sync', () => r && s.emit('state', snap(r)));
  s.on('disconnect', () => { if (!r) return; if (--r.people === 0) r.empty = now(); send(); lobby(); });
});

// boş kalan oda 10 dakika sonra silinir
setInterval(() => {
  for (const [key, r] of rooms) if (!r.people && now() - r.empty > 600000) { rooms.delete(key); lobby(); }
}, 60000);

http.listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
