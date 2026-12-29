const COVERS = {
  "s11": "img/s11.jpg",
  "s12": "img/s12.jpg",
  "s0": "img/s0.jpg",
  "s1": "img/s1.jpg",
  "s2": "img/s2.jpg",
  "s3": "img/s3.jpg",
  "s4": "img/s4.jpg",
  "s5": "img/s5.jpg",
  "s6": "img/s6.jpg",
  "s7": "img/s7.jpg",
  "s8": "img/s8.jpg",
  "s9": "img/s9.jpg",
  "s10": "img/s10.jpg"
};
const $ = id => document.getElementById(id);
const base = [
  ['グライド', 'lily chou chou'],
  ['wink wink', 'charli xcx'],
  ['ginger', 'brockhampton'],
  ['what is love', 'exo-k'],
  ['yestoday', 'nct u'],
  ['i spy', 'nct wish'],
  ['talk talk featuring troye sivan', 'charli xcx'],
  ['boss', 'nct u'],
  ['bleach', 'brockhampton'],
  ['ขี้แง (Boys Don\'t Cry)', 'proxie'],
  ['boo thang', 'woojin of lngshot'],
  ['princess', 'feng'],
  ['you ready?', 'nettspend']
];
let S = { songs: base.map(([t, a], i) => ({ id: 's' + i, t, a, lib: true })), pls: [] };
const lib = ['s1', 's5', 's7', 's9', 's6', 's2', 's3', 's4', 's8', 's10', 's12', 's11'];
S.pls = [
  { name: 'studying', ids: lib.slice(0, 7) },
  { name: 'working out', ids: [...lib] }
];
lib.unshift('s0');
const AUDIO = {
  "s0": "audio/s0.m4a",
  "s1": "audio/s1.m4a",
  "s2": "audio/s2.m4a",
  "s3": "audio/s3.m4a",
  "s4": "audio/s4.m4a",
  "s5": "audio/s5.m4a",
  "s6": "audio/s6.m4a",
  "s7": "audio/s7.m4a",
  "s8": "audio/s8.m4a",
  "s9": "audio/s9.m4a",
  "s10": "audio/s10.m4a",
  "s11": "audio/s11.m4a",
  "s12": "audio/s12.m4a"
};
const source = s => s.audio ? url(s.audio) : AUDIO[s.id];
let fromPl = false;
let cur = 's0',
  queue = S.songs.map(s => s.id),
  open = null,
  pending = null,
  db;
const audio = new Audio(),
  urls = new Map();
const url = f => {
  if (!urls.has(f)) urls.set(f, URL.createObjectURL(f));
  return urls.get(f);
};
const get = id => S.songs.find(s => s.id === id);

function save() {
  try {
    db.transaction('k', 'readwrite').objectStore('k').put(S, 's');
  } catch (e) {
    $('msg').textContent = 'could not save on this browser';
  }
}

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

function art(e, s) {
  const src = s.cover ? url(s.cover) : COVERS[s.id];
  e.style.backgroundImage = src ? `url("${src}")` : '';
  e.textContent = src ? '' : [...s.t][0];
}

function pick(s, from) {
  const b = el('button', '', 'pick'),
    i = el('div', '', 'art'),
    d = el('div');
  art(i, s);
  d.append(el('b', s.t), el('span', s.a));
  b.append(i, d);
  b.onclick = () => {
    if (!$('mine').hidden) fromPl = open !== null;
    queue = from;
    play(s.id);
    tab(false);
  };
  return b;
}

function play(id) {
  cur = id;
  const s = get(id);
  audio.pause();
  $('fill').style.width = 0;
  if (load(s)) audio.play().catch(() => {});
  render();
}

function load(s) {
  const src = source(s);
  if (src) {
    audio.src = src;
    $('status').textContent = '';
  } else {
    audio.removeAttribute('src');
    $('status').textContent = 'no mp3 yet: import it in my songs';
  }
  return src;
}

function start() {
  const all = S.songs.filter(s => s.lib),
    ready = all.filter(source),
    l = ready.length ? ready : all;
  if (!l.length) return;
  const s = l[Math.floor(Math.random() * l.length)];
  cur = s.id;
  load(s);
  render();
}

function render() {
  const s = get(cur) || S.songs[0];
  $('title').textContent = s ? s.t : '';
  $('artist').textContent = s ? s.a : '';
  if (s) art($('cover'), s);

  const q = queue.filter(get),
    at = q.indexOf(cur),
    rest = [...q.slice(at + 1), ...q.slice(0, Math.max(at, 0))];

  $('next').replaceChildren(...rest.slice(0, 4).map(id => pick(get(id), q)));
  $('more').hidden = $('more').previousElementSibling.hidden = fromPl;
  $('more').replaceChildren(...rest.slice(4, 12).map(id => pick(get(id), q)));

  const p = S.pls[open],
    ids = p ? p.ids.filter(get) : S.songs.filter(x => x.lib).map(x => x.id);
  if (!p) ids.sort((a, b) => (lib.indexOf(a) + 1 || 99) - (lib.indexOf(b) + 1 || 99));
  if (p) {
    const back = el('button', '← your added songs', 'link');
    back.onclick = () => {
      open = null;
      render();
    };
    $('head').replaceChildren(back, ' / ' + p.name);
  } else {
    $('head').textContent = 'your added songs';
  }

  $('list').replaceChildren(...ids.map(id => {
    const r = el('div', '', 'song'),
      d = el('button', '⋮', 'dots');
    d.setAttribute('aria-label', 'options');
    d.onclick = e => {
      e.stopPropagation();
      menu(get(id), d);
    };
    r.append(d, pick(get(id), ids));
    return r;
  }));

  $('pls').replaceChildren(...S.pls.map((x, i) => {
    const b = el('button', '', 'pl');
    b.append(el('b', x.name), x.ids.filter(get).length + ' songs');
    b.onclick = () => {
      open = i;
      render();
    };
    const r = el('div', '', 'plrow'),
      d = el('button', '⋮', 'dots');
    d.setAttribute('aria-label', 'playlist options');
    d.onclick = e => {
      e.stopPropagation();
      plMenu(x, d);
    };
    r.append(d, b);
    return r;
  }));
}

function menu(s, anchor) {
  const m = $('menu'),
    item = (t, f) => {
      const b = el('button', t);
      b.onclick = e => {
        e.stopPropagation();
        f(b);
      };
      return b;
    };
  const show = list => m.replaceChildren(...list);
  const done = () => {
    m.hidden = true;
    save();
    render();
  };
  const choose = (accept, key) => {
    const i = $('one');
    i.accept = accept;
    i.value = '';
    i.onchange = () => {
      s[key] = i.files[0];
      done();
    };
    i.click();
  };
  const items = [
    item('add to playlist', () => show(
      S.pls.length
        ? S.pls.map(p => item(
            p.name + (p.ids.includes(s.id) ? ' ✓' : ''),
            () => {
              if (!p.ids.includes(s.id)) p.ids.push(s.id);
              done();
            }
          ))
        : [item('make a playlist first', done)]
    )),
    item(source(s) ? 'change mp3' : 'add mp3', () => choose('audio/*', 'audio')),
    item('change cover', () => choose('image/*', 'cover'))
  ];
  if (S.pls[open]) {
    items.push(item('remove from playlist', () => {
      S.pls[open].ids = S.pls[open].ids.filter(i => i !== s.id);
      done();
    }));
  }
  items.push(item('delete from your songs', b => {
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'click again to delete';
      return;
    }
    S.songs = S.songs.filter(x => x !== s);
    S.pls.forEach(p => p.ids = p.ids.filter(i => i !== s.id));
    if (cur === s.id) {
      audio.pause();
      cur = S.songs[0]?.id;
    }
    done();
  }));
  show(items);
  m.hidden = false;
  const r = anchor.getBoundingClientRect();
  const b = document.body.getBoundingClientRect();
  m.style.left = (r.right - b.left) / zoom + 'px';
  m.style.top = (r.top - b.top) / zoom + 'px';
}

let zoom = 1;

function fit() {
  zoom = Math.min(document.documentElement.clientWidth / 1280, innerHeight / 832);
  document.body.style.zoom = zoom;
}

onresize = fit;
fit();
document.onclick = () => $('menu').hidden = true;

function plMenu(p, anchor) {
  const m = $('menu'),
    b = el('button', 'delete playlist');
  b.onclick = e => {
    e.stopPropagation();
    if (!b.dataset.ok) {
      b.dataset.ok = 1;
      b.textContent = 'click again to delete';
      return;
    }
    const viewing = S.pls[open];
    S.pls.splice(S.pls.indexOf(p), 1);
    open = viewing && viewing !== p ? S.pls.indexOf(viewing) : null;
    m.hidden = true;
    save();
    render();
  };
  m.replaceChildren(b);
  m.hidden = false;
  const r = anchor.getBoundingClientRect(),
    o = document.body.getBoundingClientRect();
  m.style.left = (r.right - o.left) / zoom + 'px';
  m.style.top = (r.top - o.top) / zoom + 'px';
}

function tab(mine) {
  $('mine').hidden = !mine;
  $('player').hidden = mine;
  $('nM').className = mine ? 'on' : '';
  $('nP').className = mine ? '' : 'on';
}

$('nP').onclick = () => tab(false);
$('nM').onclick = () => tab(true);
$('cover').onclick = () => {
  if (!audio.getAttribute('src')) play(cur);
  else audio.paused ? audio.play() : audio.pause();
};
audio.ontimeupdate = () =>
  $('fill').style.width = (audio.currentTime / audio.duration * 100 || 0) + '%';
audio.onended = () => {
  const q = queue.filter(get);
  play(q[(q.indexOf(cur) + 1) % q.length]);
};
$('time').onclick = e => {
  const r = $('time').getBoundingClientRect();
  if (audio.duration) audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
};
$('new').onclick = () => {
  $('plName').hidden = false;
  $('plName').focus();
};
$('plName').onkeydown = e => {
  const i = e.target;
  if (e.key === 'Enter' && i.value.trim()) {
    S.pls.push({ name: i.value.trim(), ids: [] });
    save();
    render();
  }
  if (e.key === 'Enter' || e.key === 'Escape') {
    i.value = '';
    i.hidden = true;
  }
};

const norm = t => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');

function match(name) {
  const n = name.replace(/\.\w+$/, ''),
    parts = n.split(/ - |_/).map(norm);
  return [...S.songs]
    .sort((a, b) => b.t.length - a.t.length)
    .find(s => {
      if (s.id === 's0' && parts.includes('glide')) return true;
      if (s.id === 's9' && norm(n).includes('boysdon')) return true;
      const t = norm(s.t);
      return parts.includes(t) || (t.length > 4 && norm(n).includes(t));
    });
}

function take(files) {
  const out = [];
  for (const f of files) {
    const img = f.type.startsWith('image/'),
      s = match(f.name);
    if (s) {
      s[img ? 'cover' : 'audio'] = f;
      out.push((img ? 'cover' : 'mp3') + ' added to ' + s.t);
    } else if (img) {
      $('fCover').picked = f;
      $('coverText').textContent = f.name;
    } else {
      pending = f;
      $('fName').value = f.name.replace(/\.\w+$/, '');
      out.push('fill in name and artist, then add song');
    }
  }
  $('msg').textContent = out.join(' · ');
  save();
  render();
}

$('files').onchange = e => {
  take(e.target.files);
  e.target.value = '';
};
document.ondragover = e => e.preventDefault();
document.ondrop = e => {
  e.preventDefault();
  take(e.dataTransfer.files);
};
$('fCover').onchange = e => {
  e.target.picked = e.target.files[0];
  $('coverText').textContent = e.target.picked?.name || 'click here to choose the file';
};
$('add').onclick = () => {
  const t = $('fName').value.trim();
  if (!pending || !t) {
    $('msg').textContent = 'choose an mp3 and write its name';
    return;
  }
  const s = {
    id: 'u' + Date.now(),
    t,
    a: $('fArtist').value.trim() || 'unknown',
    lib: true,
    audio: pending,
    cover: $('fCover').picked
  };
  S.songs.push(s);
  queue.push(s.id);
  pending = $('fCover').picked = null;
  $('fName').value = $('fArtist').value = '';
  $('coverText').textContent = 'click here to choose the file';
  $('msg').textContent = 'added ' + t;
  save();
  render();
};

render();
try {
  const r = indexedDB.open('player', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('k');
  r.onsuccess = () => {
    db = r.result;
    const g = db.transaction('k').objectStore('k').get('s');
    g.onsuccess = () => {
      if (g.result) {
        S = g.result;
        const x = get('s0');
        if (x) x.lib = true;
        const y = get('s7');
        if (y && y.t === 'go') {
          y.t = 'boss';
          y.a = 'nct u';
        }
        queue = S.songs.map(s => s.id);
      }
      start();
    };
    g.onerror = start;
  };
  r.onerror = start;
} catch (e) {
  start();
}
