const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
app.use(express.static(__dirname + '/public'));

const rooms = new Map();
const now = () => Date.now();
const pos = r => r.pos + (r.playing ? (now() - r.at) / 1000 : 0);
const snap = r => ({ n: r.n, queue: r.queue, index: r.index, playing: r.playing, pos: pos(r), people: r.people });

io.on('connection', s => {
  let id, r;
  const send = () => io.to(id).emit('state', snap(r));
  const jump = i => { r.n = (r.n || 0) + 1; r.index = i; r.pos = 0; r.at = now(); r.playing = true; };

  s.on('join', room => {
    if (r) return;
    id = String(room).slice(0, 40);
    if (!rooms.has(id)) rooms.set(id, { queue: [], index: 0, playing: false, pos: 0, at: now(), people: 0 });
    r = rooms.get(id); r.people++; s.join(id); send();
  });
  s.on('add', v => {
    if (!r) return;
    const ids = [].concat(v).filter(x => /^[\w-]{11}$/.test(x)).slice(0, 200 - r.queue.length);
    if (!ids.length) return;
    const first = r.queue.length, ended = !r.playing && r.index >= first;
    r.queue.push(...ids);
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
  s.on('toggle', () => { if (!r || !r.queue[r.index]) return; r.pos = pos(r); r.at = now(); r.playing = !r.playing; send(); });
  s.on('seek', d => { if (!r || !Number.isFinite(d)) return; r.pos = Math.max(0, pos(r) + d); r.at = now(); send(); });
  s.on('jump', i => { if (r && Number.isInteger(i) && r.queue[i]) { jump(i); send(); } });
  s.on('ended', i => {
    if (!r || i !== r.index) return;
    if (r.queue[i + 1]) jump(i + 1); else { r.index = r.queue.length; r.playing = false; r.pos = 0; }
    send();
  });
  s.on('sync', () => r && s.emit('state', snap(r)));
  s.on('disconnect', () => { if (!r) return; if (--r.people === 0) rooms.delete(id); else send(); });
});

http.listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
