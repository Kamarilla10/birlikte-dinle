// Sahtekârı Bul: kelimeyi ve sahtekârı yalnızca sunucu bilir
const WORDS = {
  'Futbolcular': 'Messi,Ronaldo,Neymar,Mbappé,Haaland,Arda Güler,Hakan Çalhanoğlu,Kenan Yıldız,Icardi,Osimhen,Salah,Modric,Lewandowski,Muslera,Alex de Souza,Zlatan Ibrahimovic,Pelé,Maradona,Ronaldinho,Zidane,Beckham,Iniesta,Xavi,Sergio Ramos,Kyle Walker,Benzema,De Bruyne,Vinícius Júnior,Bellingham,Lamine Yamal,Neuer,Buffon,Casillas,Courtois,Kaká,Thierry Henry,Wayne Rooney,Drogba,Sneijder,Quaresma,Nani,Hagi,Arda Turan,Hakan Şükür,Rüştü Reçber,Burak Yılmaz,Ferdi Kadıoğlu,Kerem Aktürkoğlu,Dzeko,Talisca'.split(','),
  'Ünlüler': 'Tarkan,Sezen Aksu,Barış Manço,Cem Yılmaz,Kemal Sunal,Şener Şen,Acun Ilıcalı,Kıvanç Tatlıtuğ,Hadise,Ajda Pekkan,Elon Musk,Michael Jackson,Taylor Swift,Einstein,Müslüm Gürses,İbrahim Tatlıses,Orhan Gencebay,Ferdi Tayfur,Zeki Müren,Neşet Ertaş,Sertab Erener,Teoman,Ceza,Sagopa Kajmer,Ezhel,Edis,Aleyna Tilki,Beren Saat,Haluk Bilginer,Engin Altan Düzyatan,Demet Özdemir,Ata Demirer,Şahan Gökbakar,Beyazıt Öztürk,Okan Bayülgen,Müge Anlı,Seda Sayan,CZN Burak,Nusret,Enes Batur,Bill Gates,Steve Jobs,Messi,Shakira,Rihanna,Eminem,Brad Pitt,Leonardo DiCaprio,Jackie Chan,Charlie Chaplin'.split(','),
  'Film ve dizi karakterleri': 'Polat Alemdar,Behzat Ç,Recep İvedik,İnek Şaban,Harry Potter,Batman,Örümcek Adam,Joker,Shrek,Sherlock Holmes,Memati,Abdülhey,Ramiz Dayı,Ezel,Burhan Altıntop,Gaffur,İsmail Abi,Leyla,Mecnun,Erdal Bakkal,Şahika,Aksak Timur,Güdük Necmi,Kel Mahmut,Tosun Paşa,Arif Işık,Komutan Logar,Superman,Demir Adam,Hulk,Thor,Darth Vader,Yoda,Gandalf,Frodo,Jack Sparrow,James Bond,Rocky,Terminatör,Walter White,Thomas Shelby,Wednesday,Elsa,Simba,Şimşek McQueen,SüngerBob,Patrick,Tom ve Jerry,Mickey Mouse,Keloğlan'.split(','),
  'Yiyecek ve içecek': 'lahmacun,mantı,baklava,dondurma,menemen,karpuz,döner,çikolata,sushi,turşu,ayran,simit,künefe,sucuk,kumpir,midye,şalgam,waffle,hamburger,limonata,mısır,pekmez,pizza,makarna,pilav,kuru fasulye,mercimek çorbası,iskender,çiğ köfte,içli köfte,börek,gözleme,poğaça,sarma,dolma,kebap,köfte,tost,omlet,bal,reçel,zeytin,peynir,yoğurt,çay,Türk kahvesi,boza,salep,sütlaç,lokum'.split(','),
  'Mekanlar': 'hastane,okul,stadyum,havalimanı,kütüphane,sinema,berber,plaj,müze,pazar,hamam,lunapark,akvaryum,otogar,fırın,karakol,düğün salonu,kamp alanı,asansör,sauna,restoran,kafe,market,eczane,banka,postane,cami,tiyatro,hayvanat bahçesi,park,spor salonu,yüzme havuzu,benzinlik,otel,apartman,çatı,bodrum kat,fabrika,çiftlik,orman,çöl,ada,mağara,uzay istasyonu,denizaltı,gemi,tren garı,adliye,hapishane,internet kafe'.split(','),
  'Eşyalar': 'şemsiye,kumanda,ayna,terlik,kulaklık,buzdolabı,anahtar,yastık,tost makinesi,diş fırçası,pusula,merdiven,tırnak makası,semaver,powerbank,dürbün,paspas,televizyon,telefon,bilgisayar,klavye,fare,şarj aleti,saat,gözlük,cüzdan,çanta,valiz,makas,çekiç,tornavida,süpürge,ütü,çamaşır makinesi,fırça,tarak,havlu,sabun,yorgan,halı,perde,lamba,mum,çakmak,tencere,tava,çaydanlık,kaşık,kalem,silgi'.split(','),
  'Hayvanlar': 'penguen,zürafa,kirpi,köpekbalığı,bukalemun,baykuş,deve,ahtapot,flamingo,koala,yarasa,yengeç,sincap,timsah,papağan,salyangoz,denizanası,aslan,kaplan,fil,maymun,ayı,kurt,tilki,tavşan,at,eşek,inek,koyun,keçi,tavuk,horoz,ördek,kaz,hindi,kartal,güvercin,martı,yunus,balina,kaplumbağa,yılan,kurbağa,arı,karınca,kelebek,örümcek,sivrisinek,panda,kanguru'.split(','),
  'Meslekler': 'pilot,aşçı,dişçi,itfaiyeci,hakem,çiftçi,dedektif,astronot,kuaför,cankurtaran,garson,marangoz,doktor,hemşire,öğretmen,avukat,hakim,polis,asker,mühendis,mimar,ressam,şarkıcı,oyuncu,yazar,gazeteci,fotoğrafçı,şoför,kaptan,hostes,postacı,kasap,manav,bakkal,fırıncı,terzi,tamirci,elektrikçi,tesisatçı,boyacı,madenci,balıkçı,çoban,veteriner,eczacı,muhasebeci,antrenör,yayıncı,palyaço,sihirbaz'.split(','),
  'Aktiviteler': 'mangal yapmak,balık tutmak,taşınmak,paraşütle atlamak,tıraş olmak,halay çekmek,sınava girmek,araba yıkamak,yüzmek,koşmak,uyumak,yemek yapmak,bulaşık yıkamak,çamaşır asmak,alışveriş yapmak,kamp yapmak,dağa tırmanmak,bisiklet sürmek,kayak yapmak,dans etmek,şarkı söylemek,resim yapmak,kitap okumak,film izlemek,oyun oynamak,fotoğraf çekmek,diş fırçalamak,duş almak,ütü yapmak,ev temizlemek,köpek gezdirmek,çiçek sulamak,düğüne gitmek,askere gitmek,tatile çıkmak,uçağa binmek,otobüs beklemek,trafikte kalmak,sıraya girmek,pazarlık yapmak,hediye almak,doğum günü kutlamak,uçurtma uçurmak,piknik yapmak,maç izlemek,ders çalışmak,kahve falı bakmak,selfie çekmek,boks yapmak,ata binmek'.split(','),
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
      turn: g.phase === 'clue' ? g.order[g.turn % g.order.length] : null,
      order: g.order || [], spyWon: g.spyWon,
      clues: g.clues, result: g.result
    });
  };
  const finish = (g, spyWon, text) => {
    for (const p of g.players) if ((p.id === g.spy) === spyWon) p.score += spyWon ? 2 : 1;
    g.phase = 'end'; g.result = text; g.spyWon = spyWon;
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
      g.spy = pick(g.players).id; g.phase = 'clue'; g.turn = 0;
      // her turda ipucu sırası yeniden karılır
      g.order = g.players.map(p => p.id);
      for (let i = g.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [g.order[i], g.order[j]] = [g.order[j], g.order[i]];
      }
      g.clues = []; g.votes = {}; g.ready = []; g.result = ''; send(g); lobby();
    });
    s.on('clue', text => {
      if (!g || g.phase !== 'clue' || g.order[g.turn % g.order.length] !== s.id) return;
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
  return list; // ana menüdeki canlı sayılar için
};
