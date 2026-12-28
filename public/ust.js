// Ortak üst bar, ad ve tema
(() => {
  const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const themes = [['', 'Mor', '#9b5de5'], ['gece', 'Gece mavisi', '#4d7cff'], ['yesil', 'Koyu yeşil', '#2fbf87']];
  const css = document.createElement('style');
  css.textContent = `
#ust{display:flex;align-items:center;gap:10px;max-width:1100px;margin:0 auto;padding:10px 12px;font:600 15px/1.2 "Segoe UI",system-ui,sans-serif;color:#fff}
#ust a,#ust button,#ust input{font:inherit;color:#fff;background:#ffffff14;border:1px solid #ffffff1f;border-radius:999px;box-shadow:none;margin:0;padding:8px 14px;text-decoration:none;cursor:pointer;width:auto;min-height:38px;transform:none}
#ust strong{flex:1;text-align:center}#ust input{width:150px;cursor:text}#ust [hidden]{display:none}
#ust .dot{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px}
#ust .av{display:inline-grid;place-items:center;width:24px;height:24px;margin:-3px 8px -3px -7px;border-radius:50%;background:#e0a071;color:#1d0f2b;font-size:.85rem}
@media(max-width:480px){#ust strong{font-size:0}#ust .ad{margin-left:auto}#ust input{width:120px}}
html[data-tema=gece] body::before,html[data-tema=gece] body::after,html[data-tema=gece] #bg{filter:hue-rotate(-52deg)}
html[data-tema=yesil] body::before,html[data-tema=yesil] body::after,html[data-tema=yesil] #bg{filter:hue-rotate(-125deg)}
html[data-tema=gece]{background:#030712}html[data-tema=yesil]{background:#020d09}
html[data-tema=gece] body:has(#bg){background:#030712}html[data-tema=yesil] body:has(#bg){background:#020d09}
html[data-tema=gece] section{background:#08101ff2}html[data-tema=yesil] section{background:#061610f2}
html[data-tema=gece] body.menu{background:radial-gradient(700px 420px at 50% -10%,#142f66,transparent),#030712}
html[data-tema=yesil] body.menu{background:radial-gradient(700px 420px at 50% -10%,#0f4a35,transparent),#020d09}
html[data-tema=gece] #app{--panel:#0a1428eb}html[data-tema=yesil] #app{--panel:#08201700}
html[data-tema=yesil] #app{--panel:#081c14eb}`;
  document.head.append(css);

  const bar = document.createElement('div');
  bar.id = 'ust';
  const menu = location.pathname === '/' || location.pathname === '/index.html';
  bar.innerHTML = (menu ? '' : '<a href="/">← Ana sayfa</a>') + '<strong>Ckör</strong><button type="button" class="tema"></button><button type="button" class="ad"></button><input maxlength="20" placeholder="Adın" aria-label="Adın" hidden>';
  document.body.prepend(bar);
  const theme = bar.querySelector('.tema'), name = bar.querySelector('.ad'), input = bar.querySelector('input');

  let t = Math.max(0, themes.findIndex(x => x[0] === get('tema')));
  const paint = () => {
    const [key, label, color] = themes[t];
    document.documentElement.dataset.tema = key;
    theme.innerHTML = '<span class="dot" style="background:' + color + '"></span>';
    theme.title = theme.ariaLabel = 'Tema: ' + label;
  };
  theme.onclick = () => { t = (t + 1) % themes.length; set('tema', themes[t][0]); paint(); };

  const show = () => {
    const v = get('nick'), av = document.createElement('span');
    av.className = 'av';
    av.textContent = v ? [...v][0].toLocaleUpperCase('tr') : '?';
    name.replaceChildren(av, v || 'Adını yaz');
  };
  const fields = () => document.querySelectorAll('#nick, #enter #name');
  name.onclick = () => { name.hidden = true; input.hidden = false; input.value = get('nick'); input.focus(); };
  const done = () => {
    if (input.hidden) return;
    const v = input.value.trim();
    input.hidden = true; name.hidden = false;
    if (v) { set('nick', v); fields().forEach(f => { f.value = v; f.dispatchEvent(new Event('change')); }); }
    show();
  };
  input.onblur = done;
  input.onkeydown = e => { if (e.key === 'Enter') done(); };
  document.addEventListener('input', e => { if (e.target.matches('#nick, #enter #name')) { set('nick', e.target.value.trim()); show(); } });
  addEventListener('DOMContentLoaded', () => fields().forEach(f => { if (get('nick')) f.value = get('nick'); }));
  paint(); show();
})();
