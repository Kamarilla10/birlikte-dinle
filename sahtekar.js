// Sahtekârı Bul: kelimeyi ve sahtekârı yalnızca sunucu bilir
const WORDS = {
  Yiyecek: ['lahmacun', 'mantı', 'baklava', 'dondurma', 'menemen', 'karpuz', 'döner', 'çikolata', 'sushi', 'turşu'],
  Mekan: ['hastane', 'okul', 'stadyum', 'havalimanı', 'kütüphane', 'sinema', 'berber', 'plaj', 'müze', 'pazar'],
  Hayvan: ['penguen', 'zürafa', 'kirpi', 'köpekbalığı', 'bukalemun', 'baykuş', 'deve', 'ahtapot'],
  Eşya: ['şemsiye', 'kumanda', 'ayna', 'terlik', 'kulaklık', 'buzdolabı', 'anahtar', 'yastık'],
  Meslek: ['pilot', 'aşçı', 'dişçi', 'itfaiyeci', 'hakem', 'çiftçi', 'dedektif']
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const low = t => String(t).trim().toLocaleLowerCase('tr');

module.exports = nsp => {
  const rooms = new Map();
  const list = () => [...rooms].map(([name, g]) => ({ name, count: g.players.length, open: g.phase === 'lobby' }));
  const lobby = () => nsp.emit('rooms', list());
  const tally = g => { const n = {}; for (const v of Object.values(g.votes)) n[v] = (n[v] || 0) + 1; return n; };
  const send = g => {
    const counts = tally(g);
    for (const p of g.players) nsp.to(p.id).emit('state', {
      phase: g.phase, me: p.id, host: g.players[0].id, category: g.category,
      word: g.phase === 'end' ? g.word : p.id === g.spy ? null : g.word, spy: p.id === g.spy,
      spyId: g.phase === 'guess' || g.phase === 'end' ? g.spy : null,
      players: g.players.map(x => ({ id: x.id, name: x.name, score: x.score, voted: x.id in g.votes, got: counts[x.id] || 0 })),
      myVote: g.votes[p.id] || null, ready: g.ready?.length || 0, need: Math.floor(g.players.length / 2) + 1, iAmReady: !!g.ready?.includes(p.id),
      turn: g.phase === 'clue' ? g.players[g.turn % g.players.length].id : null,
      clues: g.clues, result: g.result
    });
  };
  const finish = (g, spyWon, text) => {
    for (const p of g.players) if ((p.id === g.spy) === spyWon) p.score += spyWon ? 2 : 1;
    g.phase = 'end'; g.result = text;
  };
  const count = g => {
    if (Object.keys(g.votes).length < g.players.length) return;
    const n = tally(g);
    const top = Math.max(...Object.values(n)), first = Object.keys(n).filter(k => n[k] === top);
    if (first.length === 1 && first[0] === g.spy) g.phase = 'guess';
    else finish(g, true, 'Sahtekâr yakalanamadı ve kazandı!');
  };

  nsp.on('connection', s => {
    let g, code;
    s.emit('rooms', list());
    s.on('join', (room, name) => {
      name = String(name || '').trim().slice(0, 20);
      code = low(room).slice(0, 20);
      if (g || !name || !code) return;
      let found = rooms.get(code);
      if (!found) rooms.set(code, found = { phase: 'lobby', players: [], votes: {}, clues: [], turn: 0 });
      if (found.phase !== 'lobby') return s.emit('problem', 'Tur sürüyor, bitince tekrar dene.');
      if (found.players.length >= 12) return s.emit('problem', 'Oda dolu.');
      if (found.players.some(p => low(p.name) === low(name))) return s.emit('problem', 'Bu ad odada var.');
      g = found; g.players.push({ id: s.id, name, score: 0 }); send(g); lobby();
    });
    s.on('start', () => {
      if (!g || g.players[0].id !== s.id || !['lobby', 'end'].includes(g.phase)) return;
      if (g.players.length < 3) return s.emit('problem', 'En az 3 kişi gerekli.');
      g.category = pick(Object.keys(WORDS)); g.word = pick(WORDS[g.category]);
      g.spy = pick(g.players).id; g.phase = 'clue'; g.turn = Math.floor(Math.random() * g.players.length);
      g.clues = []; g.votes = {}; g.ready = []; g.result = ''; send(g); lobby();
    });
    s.on('clue', text => {
      if (!g || g.phase !== 'clue' || g.players[g.turn % g.players.length].id !== s.id) return;
      text = String(text || '').trim().slice(0, 40);
      if (!text) return;
      if (s.id !== g.spy && low(text).includes(low(g.word))) return s.emit('problem', 'Kelimenin kendisini yazamazsın.');
      g.clues.push({ name: g.players.find(p => p.id === s.id).name, text });
      g.turn++;
      send(g);
    });
    // oyuncuların çoğunluğu "Tahmin et" derse ipucu bölümü biter
    s.on('ready', () => {
      if (!g || g.phase !== 'clue') return;
      g.ready = g.ready.includes(s.id) ? g.ready.filter(x => x !== s.id) : [...g.ready, s.id];
      if (g.ready.length > g.players.length / 2) g.phase = 'vote';
      send(g);
    });
    s.on('vote', id => {
      if (!g || g.phase !== 'vote' || id === s.id || !g.players.some(p => p.id === id)) return;
      g.votes[s.id] = id; count(g); send(g);
    });
    s.on('guess', text => {
      if (!g || g.phase !== 'guess' || s.id !== g.spy) return;
      const right = low(text) === low(g.word);
      finish(g, right, right ? 'Sahtekâr yakalandı ama kelimeyi bildi ve kazandı!' : 'Sahtekâr yakalandı! Diğerleri kazandı.');
      send(g); lobby();
    });
    s.on('disconnect', () => {
      if (!g) return;
      g.players = g.players.filter(p => p.id !== s.id);
      if (!g.players.length) { rooms.delete(code); return lobby(); }
      // tur sırasında biri çıkarsa tur iptal olur
      if (g.phase !== 'lobby') { g.phase = 'lobby'; g.clues = []; g.votes = {}; g.ready = []; g.result = ''; }
      send(g); lobby();
    });
  });
};
