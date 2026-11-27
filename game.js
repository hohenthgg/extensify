// Escalada da Selva — mini-jogo do Extensify
// Arraste para trás para mirar, solte para pular. Moedas e cards vivem só na memória: recarregou, perdeu.
(() => {
  const root = document.getElementById("jogo");
  if (!root) return;
  const cv = root.querySelector(".g-canvas");
  const ctx = cv.getContext("2d");
  const $ = s => root.querySelector(s);

  // Perfil do Instagram que recebe os cards (troque aqui se precisar)
  const IG = "@extensify_";
  const DAILY_EPOCH = Date.UTC(2026, 10, 9); // desafio #1 = 09/11/2026

  // ---------- Textos ----------
  const TXT = {
    pt: {
      title: "Escalada da Selva", sub: "Arraste para trás, mire e solte. O bichinho gruda onde bater.",
      warn: "Moedas e cards somem se você recarregar a página.", play: "Jogar", cont: "Continuar", lvl: "Fase",
      daily: "Desafio do dia", dailyDone: "feito", coll: "Coleção", music: "Música", sfx: "Efeitos", on: "ligada", off: "desligada", on2: "ligados", off2: "desligados",
      paused: "Pausado", resume: "Continuar", restart: "Recomeçar", menu: "Menu", next: "Próxima fase", again: "Repetir",
      time: "Tempo", deaths: "Quedas", coins: "Moedas", rec: "Recorde", newRec: "Novo recorde!", par: "Meta",
      infinite: "Modo infinito", inf: "Infinito",
      share: "Copiar resultado", copied: "Copiado! Cole onde quiser.", nextDaily: "Próximo desafio em", official: "Sua primeira vitória de hoje conta como oficial.",
      collSub: "A cada tanto de moedas, um card novo. Baixe e mande no direct do " + IG + ".", locked: "faltam", coinsW: "moedas", dl: "Baixar PNG", back: "Voltar",
      unlocked: "Card desbloqueado!", see: "Ver",
      endA: "Ele saiu da caverna.", endB: "Obrigado por jogar.", endC: "Daqui pra frente a caverna não acaba.",
      star1: "Chegou", star2: "Dentro da meta", star3: "Sem cair",
      r_big: "Pulão!", r_good: "Boa!", r_rain: "Chuva de moedas!", r_combo: "Combo", r_near: "Por um fio!", r_ric: "Ricochete!", r_gold: "Moeda de ouro!",
      story: "Baixar story", storyHint: "Poste nos stories e marque " + IG + ". Eu reposto quem passa de fase!", storyTitle: "Passei da fase!", storyDaily: "Venci o desafio do dia!", storyEnd: "Zerei a Escalada!", storyCta: "Me reposta,", storyPlay: "Jogue em",
      zzz: "z", cardFoot: "Mande este card no direct do " + IG, cardOn: "Desbloqueado em", cardWith: "com", hidden: "Segredo"
    },
    en: {
      title: "Jungle Climb", sub: "Drag back, aim and release. The little guy sticks wherever it lands.",
      warn: "Coins and cards vanish if you reload the page.", play: "Play", cont: "Continue", lvl: "Level",
      daily: "Daily challenge", dailyDone: "done", coll: "Collection", music: "Music", sfx: "Sound", on: "on", off: "off", on2: "on", off2: "off",
      paused: "Paused", resume: "Resume", restart: "Restart", menu: "Menu", next: "Next level", again: "Replay",
      time: "Time", deaths: "Falls", coins: "Coins", rec: "Record", newRec: "New record!", par: "Target",
      infinite: "Endless mode", inf: "Endless",
      share: "Copy result", copied: "Copied! Paste it anywhere.", nextDaily: "Next challenge in", official: "Your first win of the day is the official one.",
      collSub: "Every few coins, a new card. Download it and DM it to " + IG + ".", locked: "need", coinsW: "coins", dl: "Download PNG", back: "Back",
      unlocked: "Card unlocked!", see: "See",
      endA: "He made it out of the cave.", endB: "Thanks for playing.", endC: "From here on the cave never ends.",
      star1: "Finished", star2: "Under target", star3: "No falls",
      r_big: "Big jump!", r_good: "Nice!", r_rain: "Coin shower!", r_combo: "Combo", r_near: "So close!", r_ric: "Ricochet!", r_gold: "Gold coin!",
      story: "Download story", storyHint: "Post it on your stories and tag " + IG + ". I repost everyone who clears a level!", storyTitle: "Level cleared!", storyDaily: "Beat the daily challenge!", storyEnd: "Beat Jungle Climb!", storyCta: "Repost me,", storyPlay: "Play at",
      zzz: "z", cardFoot: "DM this card to " + IG, cardOn: "Unlocked on", cardWith: "with", hidden: "Secret"
    }
  };
  const isEN = () => document.documentElement.lang === "en";
  const t = k => (isEN() ? TXT.en : TXT.pt)[k];

  // ---------- Constantes ----------
  const W = 360, PR = 11, G = 950, VMAX = 660, POWER = 5.6, CH = 512;
  const COL = {
    rock: "#031315", cave: "#0c463d", tomb: "#11584a", vine: "#2f7f4e", vine2: "#3b9a5c",
    leafA: "#24734a", leafB: "#3a9758", leafC: "#1c5f40", rim: "#2fe0ad", tusk: "#bf9363",
    pink: "#ec4f9f", pink2: "#f278b8", yellow: "#f2e14b", coin: "#36e7b5", player: "#2ee27a", goo: "#9be35a", gold: "#ffd34d"
  };

  // ---------- Utilidades ----------
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const hashStr = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const fmt = ms => { const c = Math.floor(ms / 10), m = Math.floor(c / 6000), s = Math.floor(c / 100) % 60, cc = c % 100; return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(cc).padStart(2, "0")}`; };
  const fmtS = ms => (ms / 1000).toFixed(2).replace(".", isEN() ? "." : ",");
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const dailyNum = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAILY_EPOCH) / 864e5) + 1; };

  // ---------- Som 8-bit (WebAudio, nada de arquivo) ----------
  const AU = { ctx: null, opt: load("jogo-som", { music: true, sfx: true }), musicOn: false, step: 0, nextT: 0, timer: 0 };
  function auInit() {
    if (AU.ctx) { if (AU.ctx.state === "suspended") AU.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = AU.ctx = new AC();
    AU.master = c.createGain(); AU.master.gain.value = 0.55; AU.master.connect(c.destination);
    AU.mus = c.createGain(); AU.mus.gain.value = AU.opt.music ? 0.16 : 0; AU.mus.connect(AU.master);
    AU.fx = c.createGain(); AU.fx.gain.value = AU.opt.sfx ? 0.5 : 0; AU.fx.connect(AU.master);
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    AU.noise = b;
  }
  function tone(type, f0, f1, dur, vol = 0.3, when = 0, dest) {
    if (!AU.ctx) return; const c = AU.ctx, t0 = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(dest || AU.fx); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noiz(dur, vol = 0.2, freq = 1200, when = 0, dest) {
    if (!AU.ctx) return; const c = AU.ctx, t0 = c.currentTime + when;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = AU.noise; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(dest || AU.fx); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  const SFX = {
    jump: p => { tone("square", 260 + p * 260, 620 + p * 600, 0.13, 0.18); noiz(0.06, 0.08, 2500); },
    land: v => noiz(0.07, 0.06 + v * 0.14, 500),
    coin: c => { const k = 2 ** (Math.min(c, 10) / 12); tone("square", 988 * k, 988 * k, 0.06, 0.13); tone("square", 1319 * k, 1319 * k, 0.12, 0.13, 0.055); },
    gold: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone("square", f, f, 0.12, 0.14, i * 0.06)),
    bounce: () => tone("triangle", 180, 760, 0.2, 0.35),
    die: () => { tone("square", 520, 70, 0.32, 0.2); noiz(0.25, 0.15, 800); },
    respawn: () => tone("triangle", 300, 900, 0.12, 0.2),
    cp: () => [523, 659, 784, 1047].forEach((f, i) => tone("square", f, f, 0.09, 0.12, i * 0.07)),
    finish: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone("square", f, f, 0.14, 0.14, i * 0.1)); tone("triangle", 262, 262, 0.7, 0.25, 0.6); },
    star: i => { const f = 880 * 2 ** (i * 4 / 12); tone("square", f, f, 0.18, 0.13); tone("triangle", f * 2, f * 2, 0.25, 0.1, 0.05); },
    card: () => [659, 784, 988, 1319, 1568, 1976].forEach((f, i) => tone("square", f, f, 0.1, 0.12, i * 0.05)),
    good: () => tone("square", 1047, 1568, 0.12, 0.12),
    bad: () => tone("square", 330, 220, 0.18, 0.12),
    near: () => noiz(0.18, 0.12, 3000),
    click: () => tone("square", 660, 660, 0.03, 0.08),
    wake: () => tone("triangle", 400, 800, 0.08, 0.12),
    shake: () => noiz(0.12, 0.1, 1800)
  };
  const sfx = (k, ...a) => { if (AU.ctx && AU.opt.sfx) SFX[k](...a); };

  // Música: C – Am – F – G, 132 BPM, semicolcheias
  const MEL = [
    72, 0, 76, 0, 79, 0, 76, 0, 77, 0, 76, 0, 74, 0, 72, 0, 69, 0, 72, 0, 76, 0, 72, 0, 74, 0, 72, 0, 71, 0, 69, 0,
    65, 0, 69, 0, 72, 0, 69, 0, 74, 0, 72, 0, 69, 0, 67, 0, 67, 0, 71, 0, 74, 0, 77, 0, 76, 0, 74, 0, 71, 0, 0, 0,
    84, 0, 79, 0, 76, 0, 79, 0, 81, 0, 79, 0, 76, 0, 72, 0, 81, 0, 76, 0, 72, 0, 76, 0, 77, 0, 76, 0, 72, 0, 69, 0,
    77, 0, 72, 0, 69, 0, 72, 0, 74, 0, 76, 0, 77, 0, 79, 0, 79, 0, 77, 0, 74, 0, 71, 0, 72, 0, 0, 0, 0, 0, 0, 0
  ];
  const ROOT = [48, 45, 41, 43];
  const mf = m => 440 * 2 ** ((m - 69) / 12);
  function musicTick() {
    if (!AU.ctx || !AU.musicOn) return;
    const c = AU.ctx, sx = 60 / 132 / 4;
    if (AU.nextT < c.currentTime) AU.nextT = c.currentTime + 0.05;
    while (AU.nextT < c.currentTime + 0.15) {
      const s = AU.step % 128, bar = Math.floor(s / 16) % 4, w = AU.nextT - c.currentTime, sb = s % 16;
      const m = MEL[s]; if (m) tone("square", mf(m), mf(m), sx * 1.7, 0.16, w, AU.mus);
      if (sb % 4 === 0) tone("triangle", mf(ROOT[bar] + (sb % 8 ? 12 : 0)), mf(ROOT[bar] + (sb % 8 ? 12 : 0)), sx * 3, 0.5, w, AU.mus);
      if (sb % 4 === 2) noiz(0.03, 0.12, 6000, w, AU.mus);
      if (sb % 8 === 0) tone("sine", 140, 45, 0.12, 0.55, w, AU.mus);
      AU.step++; AU.nextT += sx;
    }
  }
  function musicSet(on) {
    AU.musicOn = on && AU.opt.music;
    clearInterval(AU.timer);
    if (AU.musicOn) AU.timer = setInterval(musicTick, 30);
  }
  function setOpt(k) {
    auInit(); AU.opt[k] = !AU.opt[k]; save("jogo-som", AU.opt);
    if (AU.ctx) { AU.mus.gain.value = AU.opt.music ? 0.16 : 0; AU.fx.gain.value = AU.opt.sfx ? 0.5 : 0; }
    musicSet(mode === "play"); updateSoundBtn();
  }

  // ---------- Fases desenhadas à mão ----------
  // path: [altura, centro, meia-largura]  |  blobs: [altura, x, raio, achatamento, [ângulo0°, ângulo1°, tipo]?]
  // walls: [lado, altura0, altura1, tipo]  |  flowers/cps: [altura, x]  |  gold: [altura, x]
  const HAND = [
    { id: "h1", name: { pt: "Primeiros pulos", en: "First jumps" }, H: 1600, par: 25,
      path: [[0, 180, 140], [260, 180, 115], [520, 205, 100], [760, 170, 105], [900, 140, 128], [1040, 185, 100], [1300, 175, 110], [1600, 180, 130]],
      blobs: [[640, 215, 26, 1.1]], walls: [], flowers: [], cps: [], gold: [905, 44] },
    { id: "h2", name: { pt: "Gruda e quica", en: "Stick and bounce" }, H: 2300, par: 35,
      path: [[0, 180, 140], [300, 180, 110], [600, 170, 120], [900, 190, 95], [1200, 180, 135], [1500, 170, 100], [1800, 190, 115], [2050, 180, 105], [2300, 180, 130]],
      blobs: [[1220, 180, 38, 1.0, [200, 340, "bounce"]]],
      walls: [["L", 330, 470, "bounce"], ["R", 690, 840, "bounce"], ["L", 980, 1100, "bounce"], ["R", 1540, 1700, "bounce"], ["L", 1840, 1950, "bounce"]],
      flowers: [], cps: [[1060, 200]], gold: [1990, 270] },
    { id: "h3", name: { pt: "Rosa não", en: "Not the pink" }, H: 2700, par: 45,
      path: [[0, 180, 140], [300, 175, 110], [600, 190, 108], [900, 170, 120], [1200, 185, 102], [1500, 165, 128], [1800, 190, 102], [2100, 170, 115], [2400, 185, 106], [2700, 180, 130]],
      blobs: [[1500, 220, 30, 1.2, [50, 140, "spike"]]],
      walls: [["R", 400, 520, "spike"], ["L", 700, 840, "spike"], ["R", 1000, 1130, "spike"], ["L", 1300, 1410, "spike"], ["R", 1640, 1760, "spike"], ["L", 1950, 2070, "spike"], ["R", 2250, 2370, "spike"], ["L", 2450, 2560, "bounce"]],
      flowers: [[620, 175], [1230, 205], [1880, 165], [2180, 190]], cps: [[1100, 160], [2010, 200]], gold: [1505, 66] },
    { id: "h4", name: { pt: "Dois caminhos", en: "Two paths" }, H: 3000, par: 55,
      path: [[0, 180, 140], [400, 180, 120], [800, 180, 150], [1100, 180, 148], [1300, 180, 112], [1600, 180, 152], [1900, 180, 150], [2100, 180, 108], [2350, 180, 152], [2650, 180, 140], [3000, 180, 130]],
      blobs: [[950, 180, 54, 1.6, [195, 250, "bounce"]], [1750, 178, 56, 1.5, [290, 400, "spike"]], [2500, 184, 54, 1.5, [150, 200, "bounce"]]],
      walls: [["R", 850, 1050, "spike"], ["L", 820, 1000, "bounce"], ["L", 1650, 1850, "spike"], ["R", 1650, 1820, "bounce"], ["R", 2400, 2600, "spike"], ["L", 2420, 2560, "bounce"]],
      flowers: [[2210, 140]], cps: [[1350, 180], [2150, 225]], gold: [1755, 62] },
    { id: "h5", name: { pt: "A saída", en: "The way out" }, H: 3400, par: 70, ending: true,
      path: [[0, 180, 140], [300, 180, 110], [600, 200, 102], [900, 160, 120], [1200, 190, 98], [1500, 175, 140], [1800, 185, 102], [2100, 170, 120], [2400, 190, 98], [2700, 175, 130], [3000, 180, 112], [3200, 180, 95], [3400, 180, 82]],
      blobs: [[1500, 175, 44, 1.2, [200, 340, "bounce"]], [2700, 175, 38, 1.3, [60, 120, "spike"]]],
      walls: [["L", 350, 470, "spike"], ["R", 650, 780, "bounce"], ["L", 1000, 1100, "bounce"], ["R", 1250, 1360, "spike"], ["L", 1850, 1960, "spike"], ["R", 2150, 2280, "bounce"], ["L", 2450, 2560, "spike"], ["R", 2780, 2870, "spike"], ["L", 2920, 3020, "bounce"]],
      flowers: [[800, 235], [1650, 140], [2320, 205], [3080, 150]], cps: [[1150, 180], [2000, 180], [2880, 215]], gold: [1580, 270] }
  ];
  const specFor = id => {
    if (id[0] === "h") return { id, kind: "hand", def: HAND[+id.slice(1) - 1] };
    if (id[0] === "i") { const k = +id.slice(1); return { id, kind: "proc", seed: 1000 + k * 37, n: Math.min(2 + k, 9), name: { pt: `${TXT.pt.inf} ${k}`, en: `${TXT.en.inf} ${k}` } }; }
    const d = +id.slice(1); return { id, kind: "proc", seed: d, n: 3, H: 3600, daily: true, name: { pt: `${TXT.pt.daily} #${dailyNum()}`, en: `${TXT.en.daily} #${dailyNum()}` } };
  };

  // ---------- Construção da fase ----------
  let lv;
  function buildLevel(spec) {
    const rnd = mulberry(spec.kind === "hand" ? hashStr(spec.id) : spec.seed);
    const r = (a, b) => a + rnd() * (b - a);
    const def = spec.def, n = spec.n || 2;
    const FINISH = 260;
    let H, center, half;
    if (def) {
      H = def.H;
      const pts = def.path.map(([h, c, w]) => [H - h, c, w]).sort((a, b) => a[0] - b[0]);
      const ip = (y, k) => {
        if (y <= pts[0][0]) return pts[0][k];
        for (let i = 0; i < pts.length - 1; i++) if (y < pts[i + 1][0]) { const tt = (y - pts[i][0]) / (pts[i + 1][0] - pts[i][0]), e = (1 - Math.cos(Math.PI * tt)) / 2; return pts[i][k] + (pts[i + 1][k] - pts[i][k]) * e; }
        return pts[pts.length - 1][k];
      };
      const p0 = r(0, TAU), p1 = r(0, TAU);
      center = y => ip(y, 1) + 5 * Math.sin(y / 61 + p0);
      half = y => ip(y, 2) + 4 * Math.sin(y / 43 + p1);
    } else {
      H = spec.H || Math.min(4200 + (n - 1) * 500, 8000);
      const ph = Array.from({ length: 8 }, () => r(0, TAU));
      const narrow = Math.min((n - 1) * 6, 30);
      center = y => 180 + 52 * Math.sin(y / 430 + ph[0]) + 26 * Math.sin(y / 190 + ph[1]) + 9 * Math.sin(y / 73 + ph[2]);
      half = y => {
        let h = 114 - narrow + 38 * Math.sin(y / 340 + ph[3]) + 18 * Math.sin(y / 130 + ph[4]) + 6 * Math.sin(y / 47 + ph[5]);
        const ss = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
        h = h + (Math.max(h, 128) - h) * ss(H - 520, H - 300, y);
        h = h + (Math.max(h, 118) - h) * (1 - ss(FINISH + 160, FINISH + 380, y));
        return clamp(h, 80, 160);
      };
    }
    const N = Math.ceil(H / 2) + 2;
    const Ls = new Float32Array(N), Rs = new Float32Array(N);
    for (let i = 0; i < N; i++) { const y = i * 2, c = center(y), h = half(y); Ls[i] = Math.max(16, c - h); Rs[i] = Math.min(W - 16, c + h); }
    const look = (A, y) => { const f = clamp(y / 2, 0, N - 2), i = f | 0; return A[i] + (A[i + 1] - A[i]) * (f - i); };
    const Lx = y => look(Ls, y), Rx = y => look(Rs, y);
    const sL = y => (Lx(y + 2) - Lx(y - 2)) / 4, sR = y => (Rx(y + 2) - Rx(y - 2)) / 4;
    const mid = y => (Lx(y) + Rx(y)) / 2, hw = y => (Rx(y) - Lx(y)) / 2;
    const L = { id: spec.id, spec, n, H, FINISH, Lx, Rx, sL, sR, mid, hw, blobs: [], wallP: [], coins: [], flowers: [], cps: [], deco: [], flies: [], gold: null, sky: !!(def && def.ending) };
    L.name = def ? def.name : spec.name;
    L.par = def ? def.par : Math.round((H - FINISH) / 62);

    const mkBlob = (x, y, rad, sy) => {
      const b = { x, y, rad, sy, ext: rad * 1.25 * Math.max(1, sy), a1: r(0.05, 0.12), a2: r(0.03, 0.07), p1: r(0, TAU), p2: r(0, TAU), patches: [] };
      b.rf = th => b.rad * (1 + b.a1 * Math.sin(3 * th + b.p1) + b.a2 * Math.sin(5 * th + b.p2));
      return b;
    };
    if (def) {
      for (const [h, x, rad, sy, pt] of def.blobs) { const b = mkBlob(x, H - h, rad, sy); if (pt) b.patches.push({ a0: pt[0] * Math.PI / 180, a1: pt[1] * Math.PI / 180, type: pt[2] }); if (rnd() < 0.5) b.rim = { a0: r(0, TAU), len: r(0.8, 1.5) }; L.blobs.push(b); }
      for (const [side, h0, h1, type] of def.walls) L.wallP.push({ side, y0: H - h1, y1: H - h0, type });
    } else {
      for (let y = H - 480; y > FINISH + 260; y -= r(250, 370)) {
        const h = hw(y);
        if (h < 112 || rnd() > 0.78) continue;
        const rad = Math.min(r(24, 46), h - 74), sy = r(0.85, 1.35);
        if (rad < 20) continue;
        const ext = rad * 1.25, x0 = Lx(y) + 60 + ext, x1 = Rx(y) - 60 - ext;
        if (x1 < x0) continue;
        const b = mkBlob(r(x0, x1), y, rad, sy);
        if (rnd() < 0.55) { const a0 = r(0, TAU); b.patches.push({ a0, a1: a0 + r(0.8, 1.7), type: rnd() < 0.45 + n * 0.03 ? "spike" : "bounce" }); }
        if (rnd() < 0.4) b.rim = { a0: r(0, TAU), len: r(0.8, 1.6) };
        L.blobs.push(b);
      }
      const last = { L: H, R: H };
      for (let y = H - 520; y > FINISH + 180; y -= r(150, 270)) {
        const side = rnd() < 0.5 ? "L" : "R", len = r(50, 130), y0 = y - len, y1 = y;
        if (y1 > last[side] - 30) continue;
        let type = rnd() < 0.55 + n * 0.04 ? "spike" : "bounce";
        const other = side === "L" ? "R" : "L";
        if (type === "spike" && L.wallP.some(p => p.side === other && p.type === "spike" && p.y0 < y1 + 40 && p.y1 > y0 - 40)) type = "bounce";
        L.wallP.push({ side, y0, y1, type }); last[side] = y0;
      }
    }

    L.blobDist = (b, x, y) => { const dx = x - b.x, dy = (y - b.y) / b.sy; return (Math.hypot(dx, dy) - b.rf(Math.atan2(dy, dx))) * Math.min(1, b.sy); };
    L.sdf = (x, y) => {
      let d = Math.min((x - Lx(y)) / Math.hypot(1, sL(y)), (Rx(y) - x) / Math.hypot(1, sR(y)), (H - 24) - y, L.sky ? 999 : y - 30);
      for (const b of L.blobs) if (Math.abs(b.y - y) < b.ext + 30) d = Math.min(d, L.blobDist(b, x, y));
      return d;
    };

    if (def) {
      for (const [h, x] of def.flowers) L.flowers.push({ x, y: H - h, r: 13, spin: r(-1, 1) });
      for (const [h, x] of def.cps) L.cps.push({ x, y: H - h, on: false });
      if (def.gold) L.gold = { x: def.gold[1], y: H - def.gold[0], got: false };
    } else {
      const nf = 5 + n * 2;
      for (let k = 0, tries = 0; k < nf && tries < 200; tries++) {
        const y = r(FINISH + 300, H - 600), left = rnd() < 0.5, x = left ? Lx(y) + r(26, 40) : Rx(y) - r(26, 40);
        if (L.sdf(x, y) < 18 || hw(y) < 100) continue;
        if (L.flowers.some(f => Math.abs(f.y - y) < 160)) continue;
        L.flowers.push({ x, y, r: 13, spin: r(-1, 1) }); k++;
      }
      const ncp = Math.floor((H - FINISH - 600) / 1100);
      for (let k = 1; k <= ncp; k++) {
        const y = H - 1100 * k; let x = mid(y);
        for (let tries = 0; tries < 10 && L.sdf(x, y) < 40; tries++) x = mid(y) + r(-1, 1) * (hw(y) - 40);
        L.cps.push({ x, y, on: false });
      }
    }
    for (let y = H - 110; y > FINISH + 40; y -= r(48, 72)) {
      for (let tries = 0; tries < 8; tries++) {
        const x = mid(y) + r(-0.7, 0.7) * hw(y);
        if (L.sdf(x, y) < 24) continue;
        if (L.flowers.some(f => Math.hypot(f.x - x, f.y - y) < 40)) continue;
        if (L.cps.some(c => Math.hypot(c.x - x, c.y - y) < 40)) continue;
        if (L.gold && Math.hypot(L.gold.x - x, L.gold.y - y) < 40) continue;
        L.coins.push({ x, y, got: false, ph: r(0, TAU) }); break;
      }
    }
    L.coinCount = L.coins.length;

    // Decoração
    const D = L.deco, top0 = L.sky ? FINISH + 30 : 0;
    for (let y = top0; y < H; y += r(45, 80)) D.push({ k: "tomb", x: r(Lx(y) - 10, Rx(y) + 10), y, w: r(28, 70), h: r(90, 220), a: r(0.35, 0.7) });
    for (let y = H - 140; y > top0 + 40; y -= r(150, 230)) {
      const ya = y + r(-30, 30), yb = y + r(-30, 30);
      const g = { k: "garland", ax: Lx(ya) - 4, ay: ya, bx: Rx(yb) + 4, by: yb, sag: r(30, 70), ferns: [] };
      for (let s = 0; s < 1; s += r(0.12, 0.25)) if (rnd() < 0.55) g.ferns.push({ s, len: r(18, 55) });
      D.push(g);
    }
    for (let y = top0 + 20; y < H; y += r(30, 75)) D.push({ k: "leaves", side: rnd() < 0.5 ? "L" : "R", y, n: 3 + (rnd() * 5 | 0), seed: rnd() * 1e9 | 0 });
    for (let y = top0 + 60; y < H; y += r(160, 320)) D.push({ k: "tusk", side: rnd() < 0.5 ? "L" : "R", y, len: r(22, 38), up: rnd() < 0.7 });
    for (let y = top0 + 80; y < H; y += r(140, 260)) D.push({ k: "dande", x: mid(y) + r(-0.8, 0.8) * hw(y), y, s: r(0.7, 1.1) });
    for (let y = top0 + 40; y < H; y += r(140, 300)) { const len = r(60, 170); D.push({ k: "rim", side: rnd() < 0.5 ? "L" : "R", y0: y, y1: y + len }); }
    for (let y = top0 + 100; y < H; y += r(200, 380)) D.push({ k: "buds", side: rnd() < 0.5 ? "L" : "R", y, n: 3 + (rnd() * 4 | 0) });

    // Gosma
    const cand = [];
    for (let y = FINISH + 40; y < H - 60; y += 6) for (const side of ["L", "R"]) {
      const x = side === "L" ? Lx(y) : Rx(y), sl = side === "L" ? sL(y) : sR(y), m = Math.hypot(1, sl);
      const ny = side === "L" ? -sl / m : sl / m;
      if (ny > 0.4) cand.push({ x: x + (side === "L" ? 1 : -1), y: y + 1 });
    }
    for (const b of L.blobs) for (let th = 0.9; th < 2.25; th += 0.12) { const rr = b.rf(th); cand.push({ x: b.x + Math.cos(th) * rr, y: b.y + Math.sin(th) * rr * b.sy - 1 }); }
    for (const d of D) if (d.k === "garland") { const cx = (d.ax + d.bx) / 2, cy = (d.ay + d.by) / 2 + d.sag * 2; for (const s of [0.35, 0.5, 0.65]) cand.push({ x: (1 - s) ** 2 * d.ax + 2 * (1 - s) * s * cx + s * s * d.bx, y: (1 - s) ** 2 * d.ay + 2 * (1 - s) * s * cy + s * s * d.by + 3 }); }
    L.goo = [];
    for (let i = cand.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [cand[i], cand[j]] = [cand[j], cand[i]]; }
    for (const c of cand) {
      if (L.goo.some(g => Math.hypot(g.x - c.x, g.y - c.y) < 55)) continue;
      if (rnd() < 0.75) L.goo.push({ ...c, ph: rnd(), per: r(1.8, 3.8), size: r(3.4, 5.2) });
    }
    // Vaga-lumes
    for (let y = FINISH + 60; y < H - 40; y += r(70, 130)) { const x = mid(y) + r(-0.8, 0.8) * hw(y); L.flies.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, ph: r(0, TAU) }); }
    return L;
  }

  // ---------- Estado ----------
  let coinsTotal = 0;                        // só na memória
  const bestRun = {};                        // recorde + fantasma por fase (memória)
  const golds = new Set();                   // moedas de ouro achadas (memória)
  const cardsGot = {};                       // cards desbloqueados (memória)
  let endingSeen = false;
  const prog = load("jogo-prog", { un: 1, stars: {}, inf: 0 });
  let curId = "h" + Math.min(prog.un, 5);
  let P, cam = 0, timeMs = 0, started = false, mode = "menu", runCoins = 0, checkpoint = null, deaths = 0, segDeaths = [0, 0, 0, 0, 0];
  let parts = [], drops = [], floaters = [], aim = null, deathT = 0, shake = 0, freeze = 0, combo = 0, jump = null, ghostPath = [], splits = [], bigText = null, endT = 0, idleT = 0;
  let scale = 1, dpr = 1, cssW = 360, cssH = 640, viewH = 640;
  const chunks = new Map();

  function newP(x, y, nx, ny) { return { x, y, vx: 0, vy: 0, state: "stuck", nx, ny, sq: 0, look: { x: 0, y: -1 }, blink: 0, born: 0.2, goo: 0, gooT: 0, shakeT: 0, sleep: false }; }
  function startLevel(id) {
    curId = id; lv = buildLevel(specFor(id)); chunks.clear();
    runCoins = 0; timeMs = 0; started = false; checkpoint = null; parts = []; drops = []; floaters = []; aim = null;
    deaths = 0; segDeaths = [0, 0, 0, 0, 0]; combo = 0; jump = null; ghostPath = []; splits = []; bigText = null; endT = 0; idleT = 0; freeze = 0;
    spawnStart();
    cam = clamp(P.y - viewH * 0.62, camMin(), lv.H - viewH);
    updateHud();
  }
  const camMin = () => lv && lv.sky ? lv.FINISH - viewH * 0.8 : 0;
  function spawnStart() { const y = lv.H - 24 - PR; P = newP(lv.mid(y), y, 0, -1); }
  function respawn() {
    if (checkpoint) P = newP(checkpoint.x, checkpoint.y, 0, 0); else spawnStart();
    sfx("respawn"); burst(P.x, P.y, "#c9ffe6", 10, 90, 0.35);
  }

  // ---------- Física ----------
  function grad(x, y) {
    const e = 1.2, s = lv.sdf;
    const nx = s(x + e, y) - s(x - e, y), ny = s(x, y + e) - s(x, y - e), m = Math.hypot(nx, ny) || 1;
    return { x: nx / m, y: ny / m };
  }
  function tagAt(x, y) {
    for (const p of lv.wallP) {
      if (y < p.y0 - 4 || y > p.y1 + 4) continue;
      const wx = p.side === "L" ? lv.Lx(y) : lv.Rx(y);
      if (Math.abs(x - wx) < 8) return p.type;
    }
    for (const b of lv.blobs) {
      if (!b.patches.length || Math.abs(lv.blobDist(b, x, y)) > 8) continue;
      const th = Math.atan2((y - b.y) / b.sy, x - b.x);
      for (const p of b.patches) { const d = ((th - p.a0) % TAU + TAU) % TAU; if (d <= p.a1 - p.a0) return p.type; }
    }
    return null;
  }
  function nearDanger(x, y) {
    let m = 99;
    for (const f of lv.flowers) m = Math.min(m, Math.hypot(f.x - x, f.y - y) - (PR + f.r - 3));
    for (const p of lv.wallP) if (p.type === "spike" && y > p.y0 && y < p.y1) m = Math.min(m, Math.abs(x - (p.side === "L" ? lv.Lx(y) : lv.Rx(y))) - PR - 10);
    return m;
  }
  function burst(x, y, col, n, sp = 160, life = 0.6, grav = 300) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, r: 1.5 + Math.random() * 2, g: grav }); }
  }
  function floater(x, y, text, col = "#fff", size = 15, life = 1.1) { floaters.push({ x, y, text, col, size, life, max: life }); }
  function segOf(y) { return clamp(Math.floor((1 - (y - lv.FINISH) / (lv.H - lv.FINISH)) * 5), 0, 4); }
  function die() {
    if (P.state === "dead") return;
    burst(P.x, P.y, COL.pink, 22, 220, 0.6); burst(P.x, P.y, COL.player, 14, 160, 0.5);
    P.state = "dead"; deathT = 0.28; shake = 7; aim = null; combo = 0; jump = null;
    deaths++; segDeaths[segOf(P.y)]++; sfx("die");
  }

  function step(dt) {
    now2 += dt;
    if (mode === "ending") { stepEnding(dt); stepAmbient(dt); return; }
    if (mode !== "play") return;
    if (freeze > 0) { freeze -= dt; return; }
    if (started) {
      timeMs += dt * 1000;
      const i = Math.floor(timeMs / 50);
      while (ghostPath.length / 2 <= i) ghostPath.push(P.x, P.y);
    }
    P.sq = Math.max(0, P.sq - dt * 5);
    P.born = Math.max(0, P.born - dt);
    if (P.gooT > 0) P.gooT -= dt;
    if (P.goo > 0 && P.gooT <= 0 && P.shakeT <= 0 && P.state !== "dead") { P.shakeT = 0.45; sfx("shake"); for (let i = 0; i < 8; i++) parts.push({ x: P.x, y: P.y - 6, vx: (Math.random() - 0.5) * 220, vy: -60 - Math.random() * 120, life: 0.5, max: 0.5, col: COL.goo, r: 1.6 + Math.random() * 1.4, g: 500 }); P.goo = 0; }
    P.shakeT = Math.max(0, P.shakeT - dt);
    P.blink = P.blink > 0 ? P.blink - dt : (Math.random() < dt * 0.4 ? 0.12 : 0);

    // sono
    if (P.state === "stuck" && !aim) { idleT += dt; if (idleT > 7 && !P.sleep) P.sleep = true; if (P.sleep && Math.random() < dt * 1.1) floater(P.x + 10, P.y - 14, t("zzz"), "#cfe", 12, 1.4); }
    else idleT = 0;

    if (P.state === "dead") { deathT -= dt; if (deathT <= 0) respawn(); }
    else if (P.state === "air") {
      P.vy += G * dt;
      const sp = Math.hypot(P.vx, P.vy), n = Math.max(1, Math.ceil(sp * dt / 3)), h = dt / n;
      for (let i = 0; i < n && P.state === "air"; i++) {
        const ox = P.x, oy = P.y;
        P.x += P.vx * h; P.y += P.vy * h;
        if (touchThings()) return;
        if (jump && nearDanger(P.x, P.y) < 7) jump.near = true;
        if (lv.sdf(P.x, P.y) < PR) {
          let lo = 0, hi = 1;
          for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; lv.sdf(ox + (P.x - ox) * m, oy + (P.y - oy) * m) < PR ? hi = m : lo = m; }
          P.x = ox + (P.x - ox) * lo; P.y = oy + (P.y - oy) * lo;
          const nrm = grad(P.x, P.y), tag = tagAt(P.x - nrm.x * PR, P.y - nrm.y * PR);
          if (tag === "spike") { die(); return; }
          if (tag === "bounce") {
            const vn = P.vx * nrm.x + P.vy * nrm.y;
            P.vx = (P.vx - 2 * vn * nrm.x) * 0.9; P.vy = (P.vy - 2 * vn * nrm.y) * 0.9;
            const out = P.vx * nrm.x + P.vy * nrm.y;
            if (out < 420) { P.vx += nrm.x * (420 - out); P.vy += nrm.y * (420 - out); }
            P.x += nrm.x; P.y += nrm.y; P.sq = 1; if (jump) jump.bounces++;
            burst(P.x - nrm.x * PR, P.y - nrm.y * PR, COL.yellow, 8, 120, 0.4); sfx("bounce");
            continue;
          }
          land(nrm, sp);
        }
      }
      if (P.state === "air") {
        const m = Math.hypot(P.vx, P.vy) || 1; P.look = { x: P.vx / m, y: P.vy / m };
        if (Math.random() < dt * 30) parts.push({ x: P.x - P.vx / m * 8 + (Math.random() - 0.5) * 6, y: P.y - P.vy / m * 8 + (Math.random() - 0.5) * 6, vx: 0, vy: 0, life: 0.3, max: 0.3, col: "#7af0b0", r: 1.2 + Math.random() * 1.4, g: 0 });
      }
    } else if (P.state === "stuck" && !aim && !P.sleep) {
      // olha para a moeda mais perto
      let best = null, bd = 110;
      for (const c of lv.coins) if (!c.got) { const d = Math.hypot(c.x - P.x, c.y - P.y); if (d < bd) { bd = d; best = c; } }
      if (best) { const m = bd || 1; P.look = { x: P.look.x + ((best.x - P.x) / m - P.look.x) * 0.1, y: P.look.y + ((best.y - P.y) / m - P.look.y) * 0.1 }; }
    }

    stepAmbient(dt);

    // gosma
    for (const g of lv.goo) {
      if (g.y < cam - 200 || g.y > cam + viewH + 200) continue;
      g.ph += dt / g.per;
      if (g.ph >= 1) { g.ph = 0; drops.push({ x: g.x, y: g.y + g.size * 1.8, vy: 30, s: g.size }); }
    }
    for (const d of drops) {
      d.vy += 700 * dt; d.y += d.vy * dt;
      if (P.state !== "dead" && Math.hypot(d.x - P.x, d.y - P.y) < PR + 2) { d.dead = true; P.goo = Math.min(1, P.goo + 0.6); P.gooT = 1.1; burst(d.x, d.y, COL.goo, 4, 60, 0.3); continue; }
      if (lv.sdf(d.x, d.y) < 1 || d.y > cam + viewH + 60) {
        d.dead = true;
        if (d.y < cam + viewH + 60) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 40 + Math.random() * 70; parts.push({ x: d.x, y: d.y - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.35, max: 0.35, col: COL.goo, r: 1 + Math.random() * 1.3, g: 300 }); }
      }
    }
    drops = drops.filter(d => !d.dead);

    const look = P.state === "air" ? P.vy * 0.12 : 0;
    const target = clamp(P.y - viewH * 0.62 + look, camMin(), lv.H - viewH);
    cam += (target - cam) * Math.min(1, dt * 5);
  }
  function stepAmbient(dt) {
    for (const p of parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; }
    parts = parts.filter(p => p.life > 0);
    for (const f of floaters) { f.life -= dt; f.y -= dt * 28; }
    floaters = floaters.filter(f => f.life > 0);
    if (bigText) { bigText.life -= dt; if (bigText.life <= 0) bigText = null; }
    shake = Math.max(0, shake - dt * 30);
    for (const f of lv.flies) {
      if (f.y < cam - 80 || f.y > cam + viewH + 80) continue;
      f.ph += dt;
      const dx = f.x - P.x, dy = f.y - P.y, d = Math.hypot(dx, dy);
      if (d < 60 && P.state !== "dead") { f.vx += dx / (d || 1) * 600 * dt; f.vy += dy / (d || 1) * 600 * dt; }
      f.vx += ((f.hx + Math.sin(f.ph * 0.7) * 22) - f.x) * dt * 1.2; f.vy += ((f.hy + Math.cos(f.ph * 0.9) * 16) - f.y) * dt * 1.2;
      f.vx *= 0.94; f.vy *= 0.94; f.x += f.vx * dt; f.y += f.vy * dt;
    }
  }

  function land(nrm, speed) {
    P.state = "stuck"; P.vx = P.vy = 0; P.nx = nrm.x; P.ny = nrm.y; P.sq = 1; P.look = { x: nrm.x, y: nrm.y };
    const v = clamp(speed / VMAX, 0, 1.4);
    burst(P.x - nrm.x * PR, P.y - nrm.y * PR, "#9ff5d9", 4 + (v * 8 | 0), 60 + v * 80, 0.35);
    shake = Math.max(shake, v * 3); sfx("land", v);
    if (v > 0.9) freeze = 0.025;
    rateJump();
  }
  function rateJump() {
    if (!jump) return;
    const j = jump; jump = null;
    const gain = j.y - P.y, out = [];
    if (j.coins > 0) combo++; else combo = 0;
    if (combo >= 2) { const bonus = combo - 1; coinsTotal += bonus; runCoins += bonus; out.push([`${t("r_combo")} x${combo} +${bonus}`, COL.gold, 17]); checkCards(); updateHud(); }
    if (j.coins >= 3) out.push([t("r_rain"), COL.coin, 15]);
    if (j.near) { out.push([t("r_near"), COL.pink2, 15]); sfx("near"); }
    if (j.bounces >= 2) out.push([t("r_ric"), COL.yellow, 15]);
    if (gain > 190) out.push([t("r_big"), "#fff", 16]); else if (gain > 120 && !out.length) out.push([t("r_good"), "#dfffee", 13]);
    out.slice(0, 2).forEach(([s, c, z], i) => floater(P.x, P.y - 20 - i * 18, s, c, z));
    if (out.length && combo >= 2) sfx("good");
  }

  function touchThings() {
    for (const c of lv.coins) if (!c.got && Math.hypot(c.x - P.x, c.y - P.y) < PR + 7) {
      c.got = true; runCoins++; coinsTotal++; if (jump) jump.coins++;
      burst(c.x, c.y, COL.coin, 8, 90, 0.4); sfx("coin", combo + (jump ? jump.coins : 0)); freeze = Math.max(freeze, 0.03);
      checkCards(); updateHud();
    }
    const gc = lv.gold;
    if (gc && !gc.got && Math.hypot(gc.x - P.x, gc.y - P.y) < PR + 9) {
      gc.got = true; coinsTotal += 10; runCoins += 10; golds.add(lv.id);
      burst(gc.x, gc.y, COL.gold, 26, 160, 0.8); sfx("gold"); freeze = 0.08;
      floater(gc.x, gc.y - 18, t("r_gold") + " +10", COL.gold, 18, 1.5); checkCards(); updateHud();
    }
    for (const f of lv.flowers) if (Math.hypot(f.x - P.x, f.y - P.y) < PR + f.r - 3) { die(); return true; }
    lv.cps.forEach((c, k) => {
      if (!c.on && Math.hypot(c.x - P.x, c.y - P.y) < PR + 14) {
        lv.cps.forEach(o => o.on = false); c.on = true; checkpoint = c; burst(c.x, c.y, "#8fd0ff", 16, 140, 0.6); sfx("cp");
        splits[k] = timeMs;
        const b = bestRun[lv.id];
        if (b && b.splits[k] != null) { const d = timeMs - b.splits[k]; bigText = { text: (d <= 0 ? "−" : "+") + fmtS(Math.abs(d)) + "s", col: d <= 0 ? COL.player : COL.pink2, life: 1.3, max: 1.3 }; sfx(d <= 0 ? "good" : "bad"); }
      }
    });
    if (P.y < lv.FINISH) { finish(); return true; }
    return false;
  }

  // Simulação pura de um pulo (testes e gravações)
  function sim(vx, vy) {
    let x = P.x + (P.nx || 0) * 0.8, y = P.y + (P.ny || 0) * 0.8, coins = 0, gold = false; const got = new Set(), h = 1 / 240;
    for (let i = 0; i < 240 * 4; i++) {
      vy += G * h; const ox = x, oy = y; x += vx * h; y += vy * h;
      for (const f of lv.flowers) if (Math.hypot(f.x - x, f.y - y) < PR + f.r - 3) return { dead: true };
      lv.coins.forEach((c, k) => { if (!c.got && !got.has(k) && Math.hypot(c.x - x, c.y - y) < PR + 7) { got.add(k); coins++; } });
      if (lv.gold && !lv.gold.got && Math.hypot(lv.gold.x - x, lv.gold.y - y) < PR + 9) gold = true;
      if (y < lv.FINISH) return { x, y, done: true, coins, gold };
      if (lv.sdf(x, y) < PR) {
        const n = grad(ox, oy), tag = tagAt(ox - n.x * PR, oy - n.y * PR);
        if (tag === "spike") return { dead: true };
        if (tag === "bounce") { const vn = vx * n.x + vy * n.y; vx = (vx - 2 * vn * n.x) * 0.9; vy = (vy - 2 * vn * n.y) * 0.9; const out = vx * n.x + vy * n.y; if (out < 420) { vx += n.x * (420 - out); vy += n.y * (420 - out); } x = ox + n.x; y = oy + n.y; continue; }
        return { x: ox, y: oy, coins, gold, t: i * h, nx: n.x, ny: n.y };
      }
    }
    return { dead: true };
  }

  function launchVel() {
    if (!aim) return null;
    let dx = (aim.sx - aim.cx) / scale, dy = (aim.sy - aim.cy) / scale;
    const d = Math.hypot(dx, dy);
    if (d < 8) return null;
    const v = Math.min(d * POWER, VMAX);
    dx /= d; dy /= d;
    const ok = (P.nx === 0 && P.ny === 0) || dx * P.nx + dy * P.ny > 0.12;
    return { vx: dx * v, vy: dy * v, ok, power: v / VMAX };
  }
  function launch() {
    const v = launchVel(); aim = null;
    if (!v || !v.ok || P.state !== "stuck") return;
    P.x += P.nx * 0.8; P.y += P.ny * 0.8;
    burst(P.x - P.nx * PR, P.y - P.ny * PR, "#bff7dc", 5, 70, 0.3);
    P.vx = v.vx; P.vy = v.vy; P.state = "air"; P.sq = 0.6; P.sleep = false; started = true;
    jump = { y: P.y, coins: 0, bounces: 0, near: false };
    sfx("jump", v.power);
  }

  // ---------- Fim de fase ----------
  function finish() {
    const id = lv.id, prev = bestRun[id];
    const isRec = !prev || timeMs < prev.time;
    if (isRec) bestRun[id] = { time: timeMs, path: ghostPath.slice(), splits: splits.slice() };
    const stars = 1 + (timeMs / 1000 <= lv.par ? 1 : 0) + (deaths === 0 ? 1 : 0);
    let rec = { time: timeMs, deaths, coins: runCoins, stars, isRec, prev: prev ? prev.time : null };
    if (id[0] === "h") {
      const k = +id.slice(1);
      prog.stars[id] = Math.max(prog.stars[id] || 0, stars); prog.un = Math.max(prog.un, Math.min(k + 1, 5)); if (k === 5) prog.ended = true;
      save("jogo-prog", prog);
    }
    if (id[0] === "i") { prog.inf = Math.max(prog.inf || 0, +id.slice(1)); save("jogo-prog", prog); }
    if (id[0] === "d") {
      const key = "jogo-dia-" + id.slice(1), d = load(key, null);
      const res = { time: timeMs, deaths, coins: runCoins - (golds.has(id) ? 10 : 0), total: lv.coinCount, segs: segDeaths.slice(), n: dailyNum() };
      if (!d) save(key, { first: res, best: res }); else { if (timeMs < d.best.time) d.best = res; save(key, d); }
    }
    lastResult = rec;
    sfx("finish");
    burst(P.x, P.y, COL.coin, 40, 260, 1); burst(P.x, P.y, COL.yellow, 30, 220, 1);
    updateHud();
    if (lv.sky) { mode = "ending"; endT = 0; aim = null; P.state = "end"; P.ex = P.x; P.ey = P.y; musicSet(false); return; }
    mode = "done"; P.state = "stuck"; aim = null;
    setTimeout(() => showOverlay("done"), 450);
  }
  let lastResult = null;

  // ---------- Final (fase 5) ----------
  function stepEnding(dt) {
    endT += dt;
    const sitX = lv.Rx(lv.FINISH) + 46, sitY = lv.FINISH - PR - 1;
    const k = clamp(endT / 1.3, 0, 1), e = k * k * (3 - 2 * k);
    P.x = P.ex + (sitX - P.ex) * e; P.y = P.ey + (sitY - P.ey) * e - Math.sin(k * Math.PI) * 60;
    P.look = { x: -0.6, y: -0.5 }; P.nx = 0; P.ny = -1;
    if (endT > 1.3 && !P.sat) { P.sat = true; P.sq = 1; sfx("land", 0.5); }
    P.sq = Math.max(0, P.sq - dt * 4);
    P.blink = P.blink > 0 ? P.blink - dt : (Math.random() < dt * 0.4 ? 0.12 : 0);
    const target = lv.FINISH - viewH * 0.62;
    cam += (Math.max(target, camMin()) - cam) * Math.min(1, dt * 1.6);
    if (endT > 3.2 && endT - dt <= 3.2) floater(P.x, P.y - 22, "♥", COL.pink2, 18, 1.6);
    if (endT > 4 && endT - dt <= 4) { endingSeen = true; checkCards(); showOverlay("ending"); }
  }

  // ---------- Cards colecionáveis ----------
  const CARDS = [
    { id: 1, need: 30, name: { pt: "Pelúcia", en: "Plushie" }, rar: { pt: "Comum", en: "Common" }, bg: ["#bff5d8", "#5fd99a"], frame: "#ffffff", o: {} },
    { id: 2, need: 80, name: { pt: "Gosmento", en: "Gooey" }, rar: { pt: "Comum", en: "Common" }, bg: ["#d9f7a8", "#7cc63a"], frame: "#ffffff", o: { goo: 1 } },
    { id: 3, need: 150, name: { pt: "Rei da Selva", en: "Jungle King" }, rar: { pt: "Rara", en: "Rare" }, bg: ["#1f6b4a", "#0c3b2b"], frame: "#9ee6c0", o: { acc: "crown" } },
    { id: 4, need: 250, name: { pt: "Lenda Rosa", en: "Pink Legend" }, rar: { pt: "Épica", en: "Epic" }, bg: ["#ffd0e6", "#ee4f9f"], frame: "#ffe3f0", o: { body: "#ff7fbf", dark: "#d94791", acc: "flower" } },
    { id: 5, need: 400, name: { pt: "Dourado", en: "Golden" }, rar: { pt: "Lendária", en: "Legendary" }, bg: ["#fff1b8", "#e2a91c"], frame: "#fff7d6", o: { body: "#ffd34d", dark: "#d9a21f", acc: "sparkle" } },
    { id: 6, cond: "gold", name: { pt: "Explorador", en: "Explorer" }, rar: { pt: "Secreta", en: "Secret" }, bg: ["#7fd6c8", "#0b4a44"], frame: "#ffd34d", o: { acc: "hat" }, desc: { pt: "Achou as 5 moedas de ouro", en: "Found all 5 gold coins" } },
    { id: 7, cond: "end", name: { pt: "Amanhecer", en: "Sunrise" }, rar: { pt: "Secreta", en: "Secret" }, bg: ["#ffd59a", "#f0775a"], frame: "#fff1dc", o: { acc: "sun" }, desc: { pt: "Saiu da caverna", en: "Made it out of the cave" } }
  ];
  const cardOk = c => c.need ? coinsTotal >= c.need : c.cond === "gold" ? golds.size >= 5 : endingSeen;
  function checkCards() {
    for (const c of CARDS) if (!cardsGot[c.id] && cardOk(c)) {
      cardsGot[c.id] = { date: new Date(), coins: coinsTotal, code: cardCode(c) };
      sfx("card"); toast(`${t("unlocked")} ${c.name[isEN() ? "en" : "pt"]}`);
    }
  }
  function cardCode(c) {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let h = hashStr(c.id + ":" + Date.now() + ":" + coinsTotal + ":" + Math.random()), s = "";
    for (let i = 0; i < 8; i++) { s += a[h % 32]; h = Math.floor(h / 32) ^ hashStr(s + i); h >>>= 0; }
    return `EXT-${s.slice(0, 4)}-${s.slice(4)}`;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function drawCard(c, w = 1080) {
    const k = w / 1080, cvs = document.createElement("canvas"); cvs.width = w; cvs.height = Math.round(1350 * k);
    const g = cvs.getContext("2d"); g.scale(k, k);
    const L = isEN() ? "en" : "pt", got = cardsGot[c.id];
    const gr = g.createLinearGradient(0, 0, 0, 1350); gr.addColorStop(0, c.bg[0]); gr.addColorStop(1, c.bg[1]);
    g.fillStyle = "#0c0f0d"; g.fillRect(0, 0, 1080, 1350);
    rr(g, 40, 40, 1000, 1270, 60); g.fillStyle = gr; g.fill();
    g.save(); rr(g, 40, 40, 1000, 1270, 60); g.clip();
    g.globalAlpha = 0.12; g.fillStyle = "#fff";
    for (let y = 60; y < 1350; y += 54) for (let x = 60 + ((y / 54) % 2) * 27; x < 1080; x += 54) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    g.globalAlpha = 0.35; g.fillStyle = "#fff"; g.beginPath(); g.arc(540, 560, 330, 0, TAU); g.fill();
    g.restore(); g.globalAlpha = 1;
    g.lineWidth = 14; g.strokeStyle = c.frame; rr(g, 40, 40, 1000, 1270, 60); g.stroke();
    g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.25)"; rr(g, 70, 70, 940, 1210, 44); g.stroke();
    const dark = c.id === 3 || c.id === 6;
    const ink = dark ? "#f2fff8" : "#0c0f0d", soft = dark ? "rgba(242,255,248,.7)" : "rgba(12,15,13,.65)";
    g.fillStyle = soft; g.font = "700 30px Inter, system-ui, sans-serif"; g.textAlign = "left"; g.fillText("EXTENSIFY · " + TXT[L].title.toUpperCase(), 110, 140);
    g.textAlign = "right"; g.fillText(`#${String(c.id).padStart(2, "0")} / ${String(CARDS.length).padStart(2, "0")}`, 970, 140);
    g.save(); g.translate(540, 600); g.scale(17, 17); drawFluff(g, { x: 0.25, y: -0.15 }, false, 0.05, { ...c.o, glow: false }); g.restore();
    g.textAlign = "center"; g.fillStyle = ink; g.font = "900 104px Inter, system-ui, sans-serif"; g.fillText(c.name[L], 540, 1010);
    g.font = "800 34px Inter, system-ui, sans-serif"; g.fillStyle = soft; g.fillText((c.rar[L] + " · " + (c.need ? `${c.need} ${TXT[L].coinsW}` : c.desc[L])).toUpperCase(), 540, 1066);
    if (got) {
      const d = got.date, ds = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
      g.font = "500 30px Inter, system-ui, sans-serif"; g.fillText(`${TXT[L].cardOn} ${ds} ${TXT[L].cardWith} ${got.coins} ${TXT[L].coinsW}`, 540, 1118);
      rr(g, 300, 1148, 480, 70, 35); g.fillStyle = dark ? "rgba(255,255,255,.14)" : "rgba(12,15,13,.1)"; g.fill();
      g.fillStyle = ink; g.font = "700 36px ui-monospace, JetBrains Mono, monospace"; g.fillText(got.code, 540, 1196);
      g.fillStyle = soft; g.font = "600 28px Inter, system-ui, sans-serif"; g.fillText(TXT[L].cardFoot, 540, 1262);
    }
    return cvs;
  }
  function downloadCard(id) {
    const c = CARDS.find(x => x.id === id); if (!c || !cardsGot[id]) return;
    drawCard(c).toBlob(b => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(b);
      a.download = `extensify-card-${String(id).padStart(2, "0")}-${c.name.pt.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}.png`;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }, "image/png");
  }

  // Imagem de story (1080x1920) para postar e marcar o perfil
  function drawStory() {
    const r = lastResult; if (!r) return null;
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const g = c.getContext("2d"), L = isEN() ? "en" : "pt";
    const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#0c463d"); gr.addColorStop(1, "#031315");
    g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    const gl = g.createRadialGradient(540, 860, 40, 540, 860, 620); gl.addColorStop(0, "rgba(46,226,122,.35)"); gl.addColorStop(1, "rgba(46,226,122,0)");
    g.fillStyle = gl; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = "rgba(255,255,255,.05)"; for (let y = 40; y < 1920; y += 60) for (let x = 40 + ((y / 60) % 2) * 30; x < 1080; x += 60) { g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); }
    // cipós
    for (const [y0, sag] of [[170, 60], [1500, 70]]) { g.strokeStyle = "#2f7f4e"; g.lineWidth = 8; g.beginPath(); g.moveTo(-20, y0); g.quadraticCurveTo(540, y0 + sag * 2, 1100, y0 - 10); g.stroke(); for (let s = 0.03; s < 1; s += 0.04) { const x = (1 - s) ** 2 * -20 + 2 * (1 - s) * s * 540 + s * s * 1100, y = (1 - s) ** 2 * y0 + 2 * (1 - s) * s * (y0 + sag * 2) + s * s * (y0 - 10); leaf(g, x, y, Math.PI / 2 + Math.sin(s * 30) * 0.3, 30, 9, "#2f7f4e"); } }
    for (let i = 0; i < 26; i++) { const x = (i * 211) % 1080, y = 320 + (i * 137) % 1100; g.fillStyle = "rgba(54,231,181,.2)"; g.beginPath(); g.arc(x, y, 18, 0, TAU); g.fill(); g.fillStyle = "#36e7b5"; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
    g.textAlign = "center"; g.fillStyle = "rgba(232,255,244,.75)"; g.font = "800 38px Inter, system-ui, sans-serif";
    g.fillText("EXTENSIFY · " + TXT[L].title.toUpperCase(), 540, 150);
    const isD = lv.id[0] === "d", isEnd = lv.sky;
    g.fillStyle = "#fff"; g.font = "900 104px Inter, system-ui, sans-serif";
    g.fillText(isEnd ? TXT[L].storyEnd : isD ? TXT[L].storyDaily : TXT[L].storyTitle, 540, 290);
    g.fillStyle = "#2EE27A"; g.font = "800 56px Inter, system-ui, sans-serif"; g.fillText(lv.name[L], 540, 372);
    g.save(); g.translate(540, 900); g.scale(15, 15); drawFluff(g, { x: 0.2, y: -0.3 }, false, 0.05, { acc: r.stars === 3 ? "crown" : isEnd ? "sun" : undefined }); g.restore();
    if (!isD) { g.font = "130px Inter, system-ui, sans-serif"; [0, 1, 2].forEach(i => { g.fillStyle = i < r.stars ? "#ffd34d" : "rgba(255,255,255,.15)"; g.fillText("★", 540 + (i - 1) * 150, 1250); }); }
    else { const st = dailyState(), off = st && st.first; if (off) off.segs.forEach((d, i) => { g.fillStyle = d === 0 ? "#2EE27A" : d === 1 ? "#ffd34d" : "#ec4f9f"; rr(g, 540 - 250 + i * 104 - 40, 1150, 84, 84, 16); g.fill(); }); g.fillStyle = "#fff"; g.font = "800 46px Inter"; g.fillText("#" + dailyNum(), 540, 1110); }
    const stats = [[TXT[L].time, fmt(r.time)], [TXT[L].deaths, String(r.deaths)], [TXT[L].coins, String(r.coins)]];
    stats.forEach(([k, v], i) => { const x = 220 + i * 320; rr(g, x - 140, 1300, 280, 170, 30); g.fillStyle = "rgba(6,28,26,.92)"; g.fill(); g.strokeStyle = "rgba(255,255,255,.1)"; g.lineWidth = 2; g.stroke(); g.fillStyle = "rgba(232,255,244,.7)"; g.font = "600 34px Inter, system-ui, sans-serif"; g.fillText(k, x, 1360); g.fillStyle = "#2EE27A"; g.font = "800 50px ui-monospace, monospace"; g.fillText(v, x, 1430); });
    rr(g, 140, 1620, 800, 120, 60); g.fillStyle = "#2EE27A"; g.fill();
    g.fillStyle = "#0B1A10"; g.font = "800 50px Inter, system-ui, sans-serif"; g.fillText(`${TXT[L].storyCta} ${IG}`, 540, 1697);
    const host = /^https?:/.test(location.protocol) && location.host ? location.host : "extensify";
    g.fillStyle = "rgba(232,255,244,.7)"; g.font = "600 36px Inter, system-ui, sans-serif"; g.fillText(`${TXT[L].storyPlay} ${host}`, 540, 1810);
    return c;
  }
  function downloadStory() {
    const c = drawStory(); if (!c) return;
    c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `extensify-escalada-${lv.id}.png`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }, "image/png");
  }

  // ---------- Desenho estático em blocos ----------
  function leaf(g, x, y, a, len, wid, col) {
    const c = Math.cos(a), s = Math.sin(a), px = -s * wid, py = c * wid;
    g.fillStyle = col; g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + c * len * 0.5 + px, y + s * len * 0.5 + py, x + c * len, y + s * len);
    g.quadraticCurveTo(x + c * len * 0.5 - px, y + s * len * 0.5 - py, x, y); g.fill();
  }
  const wallPt = (side, y) => {
    const x = side === "L" ? lv.Lx(y) : lv.Rx(y), sl = side === "L" ? lv.sL(y) : lv.sR(y), m = Math.hypot(1, sl);
    return side === "L" ? { x, y, nx: 1 / m, ny: -sl / m } : { x, y, nx: -1 / m, ny: sl / m };
  };
  const blobPt = (b, th) => { const r = b.rf(th), x = b.x + Math.cos(th) * r, y = b.y + Math.sin(th) * r * b.sy, n = grad(x, y); return { x, y, nx: n.x, ny: n.y }; };
  function spikes(g, pts, seed) {
    const rr2 = mulberry(seed);
    g.strokeStyle = "#a8306f"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke();
    for (const p of pts) {
      const len = 8 + rr2() * 7, ja = (rr2() - 0.5) * 0.7, c = Math.cos(ja), s = Math.sin(ja), nx = p.nx * c - p.ny * s, ny = p.nx * s + p.ny * c;
      g.strokeStyle = COL.pink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + nx * len, p.y + ny * len); g.stroke();
      g.fillStyle = COL.pink2; g.beginPath(); g.arc(p.x + nx * len, p.y + ny * len, 2.4, 0, TAU); g.fill();
    }
  }
  function bumps(g, pts) {
    g.fillStyle = COL.yellow;
    for (const p of pts) { g.beginPath(); g.arc(p.x + p.nx * 1.5, p.y + p.ny * 1.5, 3.2, 0, TAU); g.fill(); }
    g.strokeStyle = "#c8b52f"; g.lineWidth = 2.5; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke();
  }
  function drawChunk(ci) {
    const S = scale * dpr, top = ci * CH, bot = top + CH;
    const c = document.createElement("canvas"); c.width = Math.ceil(W * S); c.height = Math.ceil(CH * S);
    const g = c.getContext("2d"); g.setTransform(S, 0, 0, S, 0, -top * S);
    const inR = (y0, y1, m = 120) => y1 > top - m && y0 < bot + m;
    const F = lv.FINISH, skyCut = lv.sky ? F : -1e9;
    if (bot <= skyCut) return c; // só céu (desenhado por quadro)
    g.save();
    if (lv.sky) { g.beginPath(); g.rect(0, F, W, 1e5); g.clip(); }
    g.fillStyle = COL.cave; g.fillRect(0, top, W, CH);
    const D = lv.deco;
    for (const d of D) if (d.k === "tomb" && inR(d.y, d.y + d.h, 10)) {
      g.globalAlpha = d.a; g.fillStyle = COL.tomb; g.beginPath();
      g.moveTo(d.x - d.w / 2, d.y + d.h); g.lineTo(d.x - d.w / 2, d.y + d.w / 2); g.arc(d.x, d.y + d.w / 2, d.w / 2, Math.PI, 0); g.lineTo(d.x + d.w / 2, d.y + d.h); g.fill();
    }
    g.globalAlpha = 1;
    for (const d of D) if (d.k === "dande" && inR(d.y, d.y)) {
      g.strokeStyle = "#d9ead9"; g.lineWidth = 1.1;
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, l = 8 * d.s; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x + Math.cos(a) * l, d.y + Math.sin(a) * l); g.stroke(); g.fillStyle = "#d9ead9"; g.beginPath(); g.arc(d.x + Math.cos(a) * l, d.y + Math.sin(a) * l, 1.2, 0, TAU); g.fill(); }
      g.beginPath(); g.moveTo(d.x, d.y); g.quadraticCurveTo(d.x + 8, d.y + 6, d.x + 14, d.y + 4); g.stroke();
    }
    for (const d of D) if (d.k === "garland" && inR(Math.min(d.ay, d.by), Math.max(d.ay, d.by) + d.sag + 60)) {
      const cx = (d.ax + d.bx) / 2, cy = (d.ay + d.by) / 2 + d.sag * 2;
      const at = s => ({ x: (1 - s) ** 2 * d.ax + 2 * (1 - s) * s * cx + s * s * d.bx, y: (1 - s) ** 2 * d.ay + 2 * (1 - s) * s * cy + s * s * d.by });
      g.strokeStyle = COL.vine; g.lineWidth = 2.4; g.beginPath(); g.moveTo(d.ax, d.ay); g.quadraticCurveTo(cx, cy, d.bx, d.by); g.stroke();
      for (let s = 0.02; s < 1; s += 0.035) { const p = at(s); leaf(g, p.x, p.y, Math.PI / 2 + Math.sin(s * 40) * 0.25, 8, 2.6, COL.vine); }
      for (const f of d.ferns) {
        const p = at(f.s); g.strokeStyle = COL.vine2; g.lineWidth = 1.3; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, p.y + f.len); g.stroke();
        for (let k = 5; k < f.len; k += 6) { const l = 7 * (1 - k / f.len) + 3; leaf(g, p.x, p.y + k, Math.PI / 2 + 0.9, l, 1.8, COL.vine2); leaf(g, p.x, p.y + k, Math.PI / 2 - 0.9, l, 1.8, COL.vine2); }
      }
    }
    g.fillStyle = COL.rock;
    const y0 = Math.max(top - 12, skyCut), y1 = bot + 12;
    g.beginPath(); g.moveTo(-2, y0); for (let y = y0; y <= y1; y += 3) g.lineTo(lv.Lx(y), y); g.lineTo(-2, y1); g.fill();
    g.beginPath(); g.moveTo(W + 2, y0); for (let y = y0; y <= y1; y += 3) g.lineTo(lv.Rx(y), y); g.lineTo(W + 2, y1); g.fill();
    g.fillRect(0, lv.H - 24, W, 40); if (!lv.sky) g.fillRect(0, -10, W, 40);
    for (const b of lv.blobs) if (inR(b.y - b.ext, b.y + b.ext)) {
      g.beginPath(); for (let i = 0; i <= 64; i++) { const th = i / 64 * TAU, r = b.rf(th), x = b.x + Math.cos(th) * r, y = b.y + Math.sin(th) * r * b.sy; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.fill();
    }
    for (const d of D) {
      if (d.k === "rim" && inR(d.y0, d.y1)) {
        g.strokeStyle = COL.rim; g.lineWidth = 3; g.lineCap = "round"; g.beginPath();
        for (let y = d.y0; y <= d.y1; y += 4) { const p = wallPt(d.side, y), w = Math.sin((y - d.y0) / (d.y1 - d.y0) * Math.PI); const x = p.x + p.nx * 1.5 * w, yy = p.y + p.ny * 1.5 * w; y === d.y0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
        g.stroke();
      } else if (d.k === "leaves" && inR(d.y, d.y)) {
        const r2 = mulberry(d.seed), p = wallPt(d.side, d.y), base = Math.atan2(p.ny, p.nx);
        for (let i = 0; i < d.n; i++) { const yy = d.y + (r2() - 0.5) * 22, q = wallPt(d.side, yy), cols = [COL.leafA, COL.leafB, COL.leafC]; leaf(g, q.x - q.nx * 2, q.y - q.ny * 2, base + (r2() - 0.5) * 1.8, 10 + r2() * 14, 3 + r2() * 3, cols[r2() * 3 | 0]); }
      } else if (d.k === "tusk" && inR(d.y, d.y)) {
        const p = wallPt(d.side, d.y), a = Math.atan2(p.ny, p.nx), c2 = Math.cos(a), s = Math.sin(a), up = d.up ? -1 : 1;
        const tx = p.x + c2 * d.len, ty = p.y + s * d.len + up * d.len * 0.5;
        g.fillStyle = COL.tusk; g.beginPath(); g.moveTo(p.x - c2 * 3, p.y - 4); g.quadraticCurveTo(p.x + c2 * d.len * 0.7, p.y - 2 + up * 2, tx, ty); g.quadraticCurveTo(p.x + c2 * d.len * 0.5, p.y + 6, p.x - c2 * 3, p.y + 4); g.fill();
      } else if (d.k === "buds" && inR(d.y, d.y)) {
        for (let i = 0; i < d.n; i++) { const p = wallPt(d.side, d.y + i * 9); g.strokeStyle = "#c79a6b"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + p.nx * 9, p.y + p.ny * 9 - 3); g.stroke(); leaf(g, p.x + p.nx * 9, p.y + p.ny * 9 - 3, Math.atan2(p.ny, p.nx) - 0.6, 7, 3, "#b88a5c"); }
      }
    }
    for (const b of lv.blobs) if (b.rim && inR(b.y - b.ext, b.y + b.ext)) {
      g.strokeStyle = COL.rim; g.lineWidth = 3; g.beginPath();
      for (let i = 0; i <= 20; i++) { const p = blobPt(b, b.rim.a0 + b.rim.len * i / 20); i ? g.lineTo(p.x + p.nx * 1.2, p.y + p.ny * 1.2) : g.moveTo(p.x, p.y); } g.stroke();
    }
    for (const p of lv.wallP) if (inR(p.y0, p.y1)) { const pts = []; for (let y = p.y0; y <= p.y1; y += 6) pts.push(wallPt(p.side, y)); p.type === "spike" ? spikes(g, pts, p.y0 | 0) : bumps(g, pts); }
    for (const b of lv.blobs) if (inR(b.y - b.ext, b.y + b.ext)) for (const p of b.patches) {
      const pts = [], steps = Math.max(4, ((p.a1 - p.a0) * b.rad / 6) | 0);
      for (let i = 0; i <= steps; i++) pts.push(blobPt(b, p.a0 + (p.a1 - p.a0) * i / steps));
      p.type === "spike" ? spikes(g, pts, b.y | 0) : bumps(g, pts);
    }
    g.restore();
    if (lv.sky && inR(F - 20, F + 20)) {
      // boca da caverna: grama no topo das paredes
      for (const [x0, x1] of [[0, lv.Lx(F)], [lv.Rx(F), W]]) {
        g.fillStyle = "#2f8f4f"; g.fillRect(x0, F - 3, x1 - x0, 6);
        for (let x = x0 + 3; x < x1; x += 5) leaf(g, x, F, -Math.PI / 2 + Math.sin(x * 1.7) * 0.5, 7 + Math.sin(x) * 3, 2, x % 2 ? "#47b86b" : "#2f8f4f");
      }
    } else if (!lv.sky && inR(F - 20, F + 20)) {
      g.strokeStyle = "#47b86b"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath();
      for (let x = lv.Lx(F) - 4; x <= lv.Rx(F) + 4; x += 3) { const y = F + Math.sin(x / 22) * 4; x === lv.Lx(F) - 4 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      for (let x = lv.Lx(F) + 10; x < lv.Rx(F); x += 26) leaf(g, x, F + Math.sin(x / 22) * 4, -Math.PI / 2 + Math.sin(x) * 0.6, 10, 3.5, "#5fd486");
    }
    if (!lv.sky && F > top - 200 && F - 230 < bot) {
      const gr = g.createLinearGradient(0, 30, 0, F); gr.addColorStop(0, "rgba(3,19,21,.85)"); gr.addColorStop(1, "rgba(3,19,21,0)");
      g.fillStyle = gr; g.fillRect(0, 30, W, F - 30);
    }
    return c;
  }
  function getChunk(i) { let c = chunks.get(i); if (!c) { c = drawChunk(i); chunks.set(i, c); } return c; }

  // ---------- Personagem ----------
  function fluffPath(g, cx, cy, fn) {
    g.beginPath();
    for (let i = 0; i <= 72; i++) { const th = i / 72 * TAU, r = fn(th) + 0.9 * Math.abs(Math.sin(th * 9 + now * 3)) * (1 + 0.3 * Math.sin(th * 5)); const x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath();
  }
  function drawFluff(g, lk, blink, tilt, o = {}) {
    const s = PR * 1.3, body = o.body || COL.player, dark = o.dark || "#1fb863";
    const wob = o.shake ? Math.sin(now * 60) * 0.25 : 0;
    g.save(); g.rotate(-0.3 + tilt + wob);
    const bodyF = th => { const c = Math.abs(Math.cos(th)), sn = Math.abs(Math.sin(th)); return s / Math.pow(c ** 4 + (sn * 1.12) ** 4, 0.25); };
    const head = () => s * 0.48;
    if (o.glow !== false) { g.fillStyle = "rgba(46,226,122,.2)"; g.beginPath(); g.arc(0, -s * 0.2, s * 1.55, 0, TAU); g.fill(); }
    g.fillStyle = dark; fluffPath(g, -s * 0.08, -s * 0.98, head); g.fill(); fluffPath(g, 0, 0, bodyF); g.fill();
    g.fillStyle = body;
    g.save(); g.scale(0.9, 0.9); fluffPath(g, -s * 0.1, -s * 1.08, head); g.fill(); fluffPath(g, 0, -s * 0.04, bodyF); g.fill(); g.restore();
    g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(-s * 0.42, -s * 0.5, s * 0.28, s * 0.16, -0.6, 0, TAU); g.fill();
    if (o.goo) { g.fillStyle = COL.goo; g.beginPath(); g.ellipse(-s * 0.05, -s * 1.25, s * 0.55 * o.goo + 1, s * 0.3, 0, 0, TAU); g.fill(); for (const dx of [-0.35, 0.1, 0.4]) { g.beginPath(); g.ellipse(dx * s, -s * 1.05 + o.goo * s * 0.25, s * 0.12, s * 0.25 * o.goo + 0.5, 0, 0, TAU); g.fill(); } }
    g.restore();
    const ox = lk.x * s * 0.12, oy = lk.y * s * 0.1 - s * 0.05;
    if (o.acc) drawAcc(g, o.acc, s);
    for (const ex of [-0.4, 0.4]) {
      const x = ox + ex * s, y = oy - s * 0.08;
      if (o.sleep) { g.strokeStyle = "#0b1d14"; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, s * 0.18, 0.2, Math.PI - 0.2); g.stroke(); continue; }
      g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, y, s * 0.27, blink ? 1 : s * 0.3, 0, 0, TAU); g.fill();
      if (!blink) { g.fillStyle = "#0b1d14"; g.beginPath(); g.arc(x + lk.x * s * 0.1, y + lk.y * s * 0.1, s * 0.16, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + lk.x * s * 0.1 - s * 0.05, y + lk.y * s * 0.1 - s * 0.06, s * 0.05, 0, TAU); g.fill(); }
    }
    g.fillStyle = "rgba(255,120,170,.55)";
    for (const ex of [-0.66, 0.66]) { g.beginPath(); g.ellipse(ox + ex * s, oy + s * 0.32, s * 0.16, s * 0.09, 0, 0, TAU); g.fill(); }
    g.strokeStyle = "#0b3d22"; g.lineWidth = 1.5; g.lineCap = g.lineJoin = "round";
    g.beginPath(); g.moveTo(ox - s * 0.2, oy + s * 0.34); g.lineTo(ox - s * 0.05, oy + s * 0.48); g.lineTo(ox + s * 0.24, oy + s * 0.22); g.stroke();
  }
  function drawAcc(g, a, s) {
    g.save();
    if (a === "crown") {
      g.translate(-s * 0.15, -s * 1.55); g.rotate(-0.25);
      for (let i = -2; i <= 2; i++) leaf(g, i * s * 0.22, s * 0.25, -Math.PI / 2 + i * 0.35, s * 0.75, s * 0.16, i % 2 ? "#2f8f4f" : "#47b86b");
      g.fillStyle = COL.gold; g.beginPath(); g.arc(0, s * 0.22, s * 0.12, 0, TAU); g.fill();
    } else if (a === "flower") {
      g.translate(s * 0.45, -s * 1.3);
      g.fillStyle = "#fff"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(Math.cos(i) * s * 0.2, Math.sin(i) * s * 0.2, s * 0.16, s * 0.1, i, 0, TAU); g.fill(); }
      g.fillStyle = COL.gold; g.beginPath(); g.arc(0, 0, s * 0.12, 0, TAU); g.fill();
    } else if (a === "sparkle") {
      g.fillStyle = "#fff";
      for (const [x, y, z] of [[-1.1, -1.4, 0.22], [1.0, -0.9, 0.16], [1.2, 0.6, 0.12]]) { g.save(); g.translate(x * s, y * s); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? z * s * 0.35 : z * s; g.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } g.fill(); g.restore(); }
    } else if (a === "hat") {
      g.translate(-s * 0.12, -s * 1.45); g.rotate(-0.25);
      g.fillStyle = "#8a5a2b"; g.beginPath(); g.ellipse(0, s * 0.18, s * 0.85, s * 0.18, 0, 0, TAU); g.fill();
      g.fillStyle = "#a8743e"; rr(g, -s * 0.45, -s * 0.35, s * 0.9, s * 0.55, s * 0.2); g.fill();
      g.fillStyle = "#5a3818"; g.fillRect(-s * 0.45, s * 0.02, s * 0.9, s * 0.12);
    } else if (a === "sun") {
      g.translate(s * 1.2, -s * 1.5); g.fillStyle = COL.gold; g.beginPath(); g.arc(0, 0, s * 0.3, 0, TAU); g.fill();
      g.strokeStyle = COL.gold; g.lineWidth = s * 0.08; for (let i = 0; i < 8; i++) { const a2 = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a2) * s * 0.42, Math.sin(a2) * s * 0.42); g.lineTo(Math.cos(a2) * s * 0.6, Math.sin(a2) * s * 0.6); g.stroke(); }
    }
    g.restore();
  }

  // ---------- Desenho por quadro ----------
  let now = 0, now2 = 0;
  function drawSky() {
    const F = lv.FINISH, S = scale * dpr;
    if (cam > F + 10) return;
    const sun = clamp((endT - 1.2) / 4, 0, 1);
    ctx.save(); ctx.setTransform(S, 0, 0, S, 0, -cam * S);
    const y0 = cam - 10;
    const gr = ctx.createLinearGradient(0, F - 520, 0, F);
    gr.addColorStop(0, `rgb(${18 + sun * 60},${26 + sun * 80},${70 + sun * 110})`);
    gr.addColorStop(0.6, `rgb(${120 + sun * 100},${80 + sun * 90},${110 + sun * 40})`);
    gr.addColorStop(1, `rgb(${250},${150 + sun * 60},${90 + sun * 40})`);
    ctx.fillStyle = gr; ctx.fillRect(0, y0, W, F - y0 + 2);
    for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = F - 520 + ((i * 53) % 300); ctx.fillStyle = `rgba(255,255,255,${(1 - sun) * 0.7 * (0.5 + 0.5 * Math.sin(now * 2 + i))})`; ctx.fillRect(x, y, 1.5, 1.5); }
    const sy = F - 30 - sun * 120;
    const sg = ctx.createRadialGradient(W * 0.32, sy, 4, W * 0.32, sy, 120); sg.addColorStop(0, "rgba(255,230,150,.9)"); sg.addColorStop(1, "rgba(255,200,120,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, sy - 120, W, 240);
    ctx.fillStyle = "#ffe7a3"; ctx.beginPath(); ctx.arc(W * 0.32, sy, 22, 0, TAU); ctx.fill();
    ctx.fillStyle = "#3b2f5c"; ctx.beginPath(); ctx.moveTo(0, F); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, F - 50 - 22 * Math.sin(x / 50) - 12 * Math.sin(x / 23)); ctx.lineTo(W, F); ctx.fill();
    ctx.fillStyle = "#24443f"; ctx.beginPath(); ctx.moveTo(0, F); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, F - 22 - 12 * Math.sin(x / 37 + 1)); ctx.lineTo(W, F); ctx.fill();
    if (mode === "ending") { ctx.strokeStyle = "#1b1b2b"; ctx.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const bx = ((endT * 40 + i * 70) % (W + 80)) - 40, by = F - 200 - i * 30 + Math.sin(endT * 2 + i) * 6, w = Math.sin(endT * 10 + i) * 3; ctx.beginPath(); ctx.moveTo(bx - 6, by - w); ctx.quadraticCurveTo(bx - 3, by - 3, bx, by); ctx.quadraticCurveTo(bx + 3, by - 3, bx + 6, by - w); ctx.stroke(); } }
    ctx.restore();
  }
  function render() {
    const S = scale * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COL.rock; ctx.fillRect(0, 0, cv.width, cv.height);
    if (lv.sky) drawSky();
    const sx = shake ? (Math.random() - 0.5) * shake : 0, sy = shake ? (Math.random() - 0.5) * shake : 0;
    const c0 = Math.floor(cam / CH), c1 = Math.floor((cam + viewH) / CH);
    for (let i = c0; i <= c1; i++) ctx.drawImage(getChunk(i), sx * S, Math.round((i * CH - cam + sy) * S));
    for (const k of chunks.keys()) if (k < c0 - 1 || k > c1 + 1) chunks.delete(k);

    ctx.setTransform(S, 0, 0, S, sx * S, (-cam + sy) * S);
    const vis = y => y > cam - 40 && y < cam + viewH + 40;

    for (const f of lv.flies) if (vis(f.y)) {
      const a = 0.45 + 0.45 * Math.sin(f.ph * 4);
      ctx.fillStyle = `rgba(220,255,140,${a * 0.25})`; ctx.beginPath(); ctx.arc(f.x, f.y, 6, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(240,255,190,${a})`; ctx.beginPath(); ctx.arc(f.x, f.y, 1.6, 0, TAU); ctx.fill();
    }
    for (const c of lv.cps) if (vis(c.y)) {
      const pulse = 1 + Math.sin(now * 3) * 0.05;
      ctx.fillStyle = c.on ? "rgba(63,230,182,.35)" : "rgba(70,130,210,.55)"; ctx.beginPath(); ctx.arc(c.x, c.y, 14 * pulse, 0, TAU); ctx.fill();
      ctx.strokeStyle = c.on ? COL.player : "#6ea6e6"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = c.on ? COL.player : "#9cc5f2"; ctx.beginPath(); ctx.arc(c.x, c.y, 4, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#55c27d"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(c.x, c.y - 14); ctx.quadraticCurveTo(c.x + 3, c.y - 20, c.x, c.y - 25); ctx.stroke();
      leaf(ctx, c.x, c.y - 22, -Math.PI / 2 + 0.6, 9, 3.5, "#55c27d");
    }
    for (const c of lv.coins) if (!c.got && vis(c.y)) {
      const y = c.y + Math.sin(now * 2.2 + c.ph) * 2;
      ctx.fillStyle = "rgba(54,231,181,.18)"; ctx.beginPath(); ctx.arc(c.x, y, 8.5, 0, TAU); ctx.fill();
      ctx.fillStyle = COL.coin; ctx.beginPath(); ctx.arc(c.x, y, 4.6, 0, TAU); ctx.fill();
    }
    const gc = lv.gold;
    if (gc && !gc.got && vis(gc.y)) {
      const y = gc.y + Math.sin(now * 2) * 2.5, sc = Math.abs(Math.cos(now * 2.4));
      ctx.fillStyle = "rgba(255,211,77,.22)"; ctx.beginPath(); ctx.arc(gc.x, y, 13, 0, TAU); ctx.fill();
      ctx.fillStyle = COL.gold; ctx.beginPath(); ctx.ellipse(gc.x, y, 7 * sc + 1, 7, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "#fff6c9"; ctx.beginPath(); ctx.ellipse(gc.x - 2 * sc, y - 2, 2 * sc + 0.3, 2, 0, 0, TAU); ctx.fill();
    }
    for (const f of lv.flowers) if (vis(f.y)) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(now * f.spin);
      ctx.fillStyle = COL.pink;
      for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(-2.4, -5); ctx.lineTo(0, -f.r - 3); ctx.lineTo(2.4, -5); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
      ctx.fillStyle = "#f9d3e6"; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
      ctx.fillStyle = COL.pink; ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, TAU); ctx.fill();
      ctx.restore();
    }
    for (const g of lv.goo) if (vis(g.y)) {
      const grow = g.ph < 0.75 ? g.ph / 0.75 : 1, k = g.ph < 0.75 ? 0 : (g.ph - 0.75) / 0.25;
      const len = g.size * (0.6 + grow * 1.6 + k * 1.2), r = g.size * (0.55 + grow * 0.5);
      ctx.fillStyle = COL.goo;
      ctx.beginPath(); ctx.ellipse(g.x, g.y, g.size * 1.6, g.size * 0.9, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(g.x - g.size * 0.9, g.y); ctx.quadraticCurveTo(g.x - r * 0.25, g.y + len * 0.6, g.x - r, g.y + len);
      ctx.arc(g.x, g.y + len, r, Math.PI, 0, true); ctx.quadraticCurveTo(g.x + r * 0.25, g.y + len * 0.6, g.x + g.size * 0.9, g.y); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(g.x - r * 0.35, g.y + len - r * 0.2, r * 0.3, 0, TAU); ctx.fill();
    }
    for (const d of drops) {
      const st = Math.min(2.2, 1 + d.vy / 500);
      ctx.fillStyle = COL.goo; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.s * 0.8 / Math.sqrt(st), d.s * 0.8 * st, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(d.x - d.s * 0.25, d.y - d.s * 0.3, d.s * 0.22, 0, TAU); ctx.fill();
    }

    // fantasma do recorde
    const b = bestRun[lv.id];
    if (b && started && mode === "play") {
      const i = Math.min(Math.floor(timeMs / 50), b.path.length / 2 - 1);
      if (i >= 0) {
        const gx = b.path[i * 2], gy = b.path[i * 2 + 1];
        if (vis(gy)) {
          ctx.save(); ctx.translate(gx, gy); ctx.globalAlpha = 0.33; drawFluff(ctx, { x: 0, y: -1 }, false, 0, { body: "#e8fff4", dark: "#a7e8cd", glow: false }); ctx.restore(); ctx.globalAlpha = 1;
          ctx.fillStyle = "rgba(232,255,244,.6)"; ctx.font = "600 7px Inter, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(t("rec").toUpperCase(), gx, gy - 20);
        }
      }
    }

    // mira
    const v = aim && P.state === "stuck" ? launchVel() : null;
    if (v) {
      let x = P.x + P.nx * 0.8, y = P.y + P.ny * 0.8, vx = v.vx, vy = v.vy; const h = 1 / 60, off = (now * 3) % 1;
      let lx = x, ly = y, hit = false;
      for (let i = 0; i < 70; i++) {
        vy += G * h; x += vx * h; y += vy * h;
        if (lv.sdf(x, y) < PR) { hit = true; break; }
        lx = x; ly = y;
        if ((i + off * 3) % 3 < 1) { ctx.fillStyle = v.ok ? `rgba(235,255,245,${0.95 - i / 80})` : `rgba(255,120,150,${0.7 - i / 120})`; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); }
      }
      if (hit && v.ok) { ctx.strokeStyle = "rgba(235,255,245,.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lx, ly, 6 + Math.sin(now * 8), 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = v.ok ? `rgba(46,226,122,${0.35 + v.power * 0.5})` : "rgba(255,120,150,.5)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(P.x, P.y, PR + 9, -Math.PI / 2, -Math.PI / 2 + TAU * v.power); ctx.stroke();
    }

    // jogador
    if (P.state !== "dead") {
      ctx.save(); ctx.translate(P.x, P.y);
      const born = P.born > 0 ? 1 - P.born / 0.2 : 1; ctx.scale(born, born);
      const stuck = (P.state === "stuck" || P.state === "end") && (P.nx || P.ny);
      const a = stuck ? Math.atan2(P.ny, P.nx) : Math.atan2(P.vy, P.vx);
      let sq = P.sq * 0.22;
      if (P.state === "air") sq = -Math.min(0.2, Math.hypot(P.vx, P.vy) / 3600);
      if (v) sq = 0.16 * v.power;
      ctx.rotate(a); ctx.scale(1 - sq, 1 + sq * 0.6); ctx.rotate(-a);
      let lk = P.look;
      if (v) { const m = Math.hypot(v.vx, v.vy) || 1; lk = { x: v.vx / m, y: v.vy / m }; }
      drawFluff(ctx, lk, P.blink > 0, P.state === "air" ? P.vx / 3000 : 0, { goo: P.goo, sleep: P.sleep, shake: P.shakeT > 0 });
      ctx.restore();
    }
    for (const p of parts) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    for (const f of floaters) {
      const k = f.life / f.max, pop = k > 0.85 ? 1 + (k - 0.85) * 3 : 1;
      ctx.globalAlpha = Math.min(1, k * 2.5); ctx.font = `800 ${f.size * pop}px Inter, system-ui, sans-serif`;
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(3,19,21,.85)"; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // HUD em canvas: progresso, fantasma, tempo da divisão
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const span = lv.H - 24 - PR - lv.FINISH, bh = cv.height * 0.5, bx = cv.width - 8 * dpr, by = cv.height * 0.3;
    const prog2 = clamp(1 - (P.y - lv.FINISH) / span, 0, 1);
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(bx, by, 3 * dpr, bh);
    ctx.fillStyle = COL.player; ctx.fillRect(bx, by + bh * (1 - prog2), 3 * dpr, bh * prog2);
    if (b && started) { const i = Math.min(Math.floor(timeMs / 50), b.path.length / 2 - 1), gp = clamp(1 - (b.path[i * 2 + 1] - lv.FINISH) / span, 0, 1); ctx.fillStyle = "#e8fff4"; ctx.beginPath(); ctx.arc(bx + 1.5 * dpr, by + bh * (1 - gp), 3 * dpr, 0, TAU); ctx.fill(); }
    if (bigText) {
      const k = bigText.life / bigText.max, pop = k > 0.8 ? 1 + (k - 0.8) * 2.5 : 1;
      ctx.globalAlpha = Math.min(1, k * 3); ctx.textAlign = "center";
      ctx.font = `900 ${Math.round(38 * dpr * pop * scale)}px Inter, system-ui, sans-serif`;
      ctx.lineWidth = 6 * dpr; ctx.strokeStyle = "rgba(3,19,21,.85)"; ctx.strokeText(bigText.text, cv.width / 2, cv.height * 0.36);
      ctx.fillStyle = bigText.col; ctx.fillText(bigText.text, cv.width / 2, cv.height * 0.36); ctx.globalAlpha = 1;
    }
  }

  // ---------- HUD e telas ----------
  const elTime = $(".g-time"), elCoins = $(".g-coins b"), elLevel = $(".g-level");
  const outCoins = document.querySelectorAll("[data-game-coins]");
  const elRec = document.createElement("span"); elRec.className = "g-rec"; root.querySelector(".g-hud").appendChild(elRec);
  const sndBtn = document.createElement("button"); sndBtn.className = "g-snd"; sndBtn.setAttribute("aria-label", "Som");
  $(".g-btns").prepend(sndBtn);
  sndBtn.addEventListener("click", () => { auInit(); const on = AU.opt.music || AU.opt.sfx; AU.opt.music = AU.opt.sfx = !on; save("jogo-som", AU.opt); if (AU.ctx) { AU.mus.gain.value = AU.opt.music ? 0.16 : 0; AU.fx.gain.value = AU.opt.sfx ? 0.5 : 0; } musicSet(mode === "play"); updateSoundBtn(); });
  function updateSoundBtn() {
    const on = AU.opt.music || AU.opt.sfx;
    sndBtn.innerHTML = on ? '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  }
  const toastEl = document.createElement("button"); toastEl.className = "g-toast"; toastEl.hidden = true; root.appendChild(toastEl);
  let toastTimer = 0;
  function toast(text) {
    toastEl.innerHTML = `<b>${text}</b><span>${t("see")} →</span>`; toastEl.hidden = false;
    toastEl.classList.remove("in"); void toastEl.offsetWidth; toastEl.classList.add("in");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.hidden = true, 3800);
  }
  toastEl.addEventListener("click", () => { toastEl.hidden = true; if (mode === "play") { mode = "paused"; aim = null; musicSet(false); } showOverlay("coll"); });

  function updateHud() {
    elCoins.textContent = coinsTotal;
    if (lv) elLevel.textContent = lv.name[isEN() ? "en" : "pt"];
    outCoins.forEach(e => e.textContent = coinsTotal.toLocaleString());
    const b = lv && bestRun[lv.id];
    elRec.textContent = b ? `${t("rec")} ${fmt(b.time)}` : "";
  }

  const ov = $(".g-ov");
  const starRow = (n, anim) => `<div class="g-stars${anim ? " anim" : ""}">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}" style="--d:${i * 0.35 + 0.2}s">★</i>`).join("")}</div>`;
  function dailyState() { return load("jogo-dia-" + today(), null); }
  function shareText(r) {
    const sq = r.segs.map(d => d === 0 ? "🟩" : d === 1 ? "🟨" : "🟥").join("");
    const host = /^https?:/.test(location.protocol) && location.host ? location.host : "extensify";
    return `${t("title")} #${r.n} 🌿\n⏱ ${fmt(r.time).replace(/^00:/, "")} · 💀 ${r.deaths} · 🪙 ${r.coins}/${r.total}\n${sq}\n${host}`;
  }
  function countdown() { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.floor((m - n) / 1000); return `${String(s / 3600 | 0).padStart(2, "0")}:${String((s / 60 | 0) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }
  let cdTimer = 0;
  function showOverlay(kind) {
    ov.dataset.kind = kind; ov.hidden = false; clearInterval(cdTimer); toastEl.hidden = true;
    const L = isEN() ? "en" : "pt";
    let h = "";
    if (kind === "menu") {
      const cur = Math.min(prog.un, 5), ds = dailyState();
      h = `<canvas class="g-hero" width="160" height="160"></canvas><h3>${t("title")}</h3><p>${t("sub")}</p>
        <button class="gbtn" data-act="go" data-id="h${cur}">${t("play")} · ${t("lvl")} ${cur}</button>
        <div class="g-levels">${HAND.map((d, i) => { const ok = i + 1 <= prog.un; return `<button class="g-lv${ok ? "" : " lock"}" ${ok ? `data-act="go" data-id="${d.id}"` : "disabled"} title="${d.name[L]}"><b>${i + 1}</b><small>${"★".repeat(prog.stars[d.id] || 0) || (ok ? "·" : "🔒")}</small></button>`; }).join("")}${prog.ended ? `<button class="g-lv inf" data-act="go" data-id="i${(prog.inf || 0) + 1}"><b>∞</b><small>${t("inf")}</small></button>` : ""}</div>
        <button class="gbtn ghost" data-act="daily">${t("daily")} #${dailyNum()}${ds ? ` · ✓ ${t("dailyDone")}` : ""}</button>
        <button class="gbtn ghost" data-act="coll">${t("coll")} · ${Object.keys(cardsGot).length}/${CARDS.length}</button>
        <div class="g-toggles"><button data-act="music" class="${AU.opt.music ? "on" : ""}">♪ ${t("music")}</button><button data-act="sfx" class="${AU.opt.sfx ? "on" : ""}">◉ ${t("sfx")}</button></div>
        <p class="g-warn">${t("warn")}</p>`;
    }
    if (kind === "paused") h = `<h3>${t("paused")}</h3><button class="gbtn" data-act="resume">${t("resume")}</button><button class="gbtn ghost" data-act="restart">${t("restart")}</button><button class="gbtn ghost" data-act="menu">${t("menu")}</button>`;
    if (kind === "done") {
      const r = lastResult, isD = lv.id[0] === "d", isH = lv.id[0] === "h";
      const rec = r.isRec && r.prev != null ? `<p class="g-newrec">${t("newRec")} −${fmtS(r.prev - r.time)}s</p>` : r.isRec ? `<p class="g-newrec">${t("newRec")}</p>` : `<p class="g-sub2">${t("rec")} ${fmt(bestRun[lv.id].time)}</p>`;
      h = `<h3>${lv.name[L]}</h3>${isD ? "" : starRow(r.stars, true)}${isD ? "" : `<p class="g-sub2">${["", t("star1"), t("star2"), t("star3")].slice(1, r.stars + 1).join(" · ")} · ${t("par")} ${lv.par}s</p>`}
        <dl><div><dt>${t("time")}</dt><dd>${fmt(r.time)}</dd></div><div><dt>${t("deaths")}</dt><dd>${r.deaths}</dd></div><div><dt>${t("coins")}</dt><dd>${r.coins}</dd></div></dl>${rec}`;
      h += `<button class="gbtn story" data-act="story">📸 ${t("story")}</button><p class="g-sub2">${t("storyHint")}</p>`;
      if (isD) {
        const st = dailyState(), off = st && st.first;
        h += `<pre class="g-share">${off ? shareText(off) : ""}</pre><p class="g-sub2">${t("official")}</p><button class="gbtn" data-act="share">${t("share")}</button><p class="g-sub2">${t("nextDaily")} <b class="g-cd">${countdown()}</b></p><button class="gbtn ghost" data-act="restart">${t("again")}</button><button class="gbtn ghost" data-act="menu">${t("menu")}</button>`;
        cdTimer = setInterval(() => { const e = ov.querySelector(".g-cd"); if (e) e.textContent = countdown(); }, 1000);
      } else {
        const k = isH ? +lv.id.slice(1) : 0;
        const nextId = isH ? (k < 5 ? "h" + (k + 1) : null) : "i" + (+lv.id.slice(1) + 1);
        h += `${nextId ? `<button class="gbtn" data-act="go" data-id="${nextId}">${t("next")}</button>` : ""}<button class="gbtn ghost" data-act="restart">${t("again")}</button><button class="gbtn ghost" data-act="menu">${t("menu")}</button>`;
      }
      if (r.stars) setTimeout(() => { for (let i = 0; i < r.stars && !isD; i++) setTimeout(() => sfx("star", i), 200 + i * 350); }, 0);
    }
    if (kind === "ending") {
      h = `<h3 class="g-fade" style="--d:0s">${t("endA")}</h3><p class="g-fade" style="--d:1.2s">${t("endB")}</p>
        <dl class="g-fade" style="--d:2s"><div><dt>${t("time")}</dt><dd>${fmt(lastResult.time)}</dd></div><div><dt>${t("deaths")}</dt><dd>${lastResult.deaths}</dd></div><div><dt>${t("coins")}</dt><dd>${coinsTotal}</dd></div></dl>
        <p class="g-sub2 g-fade" style="--d:2.6s">${t("endC")}</p>
        <div class="g-fade" style="--d:3s;display:grid;gap:10px;width:100%"><button class="gbtn story" data-act="story">📸 ${t("story")}</button><button class="gbtn ghost" data-act="go" data-id="i1">${t("infinite")}</button><button class="gbtn ghost" data-act="coll">${t("coll")}</button><button class="gbtn ghost" data-act="menu">${t("menu")}</button></div>`;
    }
    if (kind === "coll") {
      const next = CARDS.find(c => c.need && !cardsGot[c.id]);
      h = `<h3>${t("coll")}</h3><p>${t("collSub")}</p>
        ${next ? `<div class="g-bar"><i style="width:${clamp(coinsTotal / next.need * 100, 0, 100)}%"></i><span>${coinsTotal}/${next.need}</span></div>` : ""}
        <div class="g-cards">${CARDS.map(c => { const got = cardsGot[c.id]; return `<div class="g-cardi${got ? "" : " lock"}"><canvas data-card="${c.id}" width="216" height="270"></canvas>${got ? `<button class="gbtn" data-act="dl" data-card="${c.id}">${t("dl")}</button>` : `<small>${c.need ? `${t("locked")} ${c.need - coinsTotal} ${t("coinsW")}` : (c.cond === "gold" ? `${t("hidden")} · ${golds.size}/5 ●` : t("hidden"))}</small>`}</div>`; }).join("")}</div>
        <p class="g-warn">${t("warn")}</p><button class="gbtn ghost" data-act="back">${t("back")}</button>`;
    }
    ov.innerHTML = `<div class="g-card g-${kind}">${h}</div>`;
    if (kind === "coll") ov.querySelectorAll("canvas[data-card]").forEach(cn => {
      const c = CARDS.find(x => x.id === +cn.dataset.card), img = drawCard(c, 216), g = cn.getContext("2d");
      if (cardsGot[c.id]) g.drawImage(img, 0, 0);
      else { g.filter = "brightness(0.15) saturate(0)"; g.drawImage(img, 0, 0); g.filter = "none"; g.fillStyle = "#fff"; g.font = "700 40px Inter"; g.textAlign = "center"; g.fillText("?", 108, 150); }
    });
    if (kind === "menu") { heroCv = ov.querySelector(".g-hero"); }
  }
  let heroCv = null, backTo = "menu";
  function hideOverlay() { ov.hidden = true; clearInterval(cdTimer); heroCv = null; }
  function play() { auInit(); mode = "play"; hideOverlay(); musicSet(true); }
  ov.addEventListener("click", async e => {
    const el = e.target.closest("[data-act]"); if (!el) return;
    const a = el.dataset.act; auInit(); sfx("click");
    if (a === "go") { startLevel(el.dataset.id); play(); }
    if (a === "daily") { startLevel("d" + today()); play(); }
    if (a === "resume") play();
    if (a === "restart") { startLevel(lv.id); play(); }
    if (a === "menu") { mode = "menu"; musicSet(false); showOverlay("menu"); }
    if (a === "coll") { backTo = ov.dataset.kind === "ending" ? "ending" : (mode === "paused" ? "paused" : "menu"); showOverlay("coll"); }
    if (a === "back") showOverlay(backTo === "ending" ? "menu" : backTo);
    if (a === "dl") downloadCard(+el.dataset.card);
    if (a === "story") downloadStory();
    if (a === "music" || a === "sfx") { setOpt(a); showOverlay("menu"); }
    if (a === "share") {
      const st = dailyState(); if (!st) return; const txt = shareText(st.first);
      try { if (navigator.share && matchMedia("(pointer:coarse)").matches) await navigator.share({ text: txt }); else await navigator.clipboard.writeText(txt); el.textContent = t("copied"); }
      catch (er) { try { await navigator.clipboard.writeText(txt); el.textContent = t("copied"); } catch (er2) {} }
    }
  });
  $(".g-pause").addEventListener("click", () => { if (mode === "play") { mode = "paused"; aim = null; musicSet(false); showOverlay("paused"); } else if (mode === "paused") play(); });
  $(".g-restart").addEventListener("click", () => { if (!lv) return; startLevel(lv.id); if (mode !== "menu") play(); });
  new MutationObserver(() => { updateHud(); if (!ov.hidden) showOverlay(ov.dataset.kind); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // ---------- Botão fixo no canto ----------
  const pop = document.querySelector(".game-pop"), fab = document.querySelector(".play-fab"), tip = document.querySelector(".play-tip");
  const fabCv = document.querySelector(".fab-cv"), fabCtx = fabCv && fabCv.getContext("2d");
  function openGame() {
    pop.hidden = false; fab.setAttribute("aria-expanded", "true"); if (tip) tip.hidden = true;
    requestAnimationFrame(resize);
    if (mode === "paused") showOverlay("paused");
    if (mode === "menu") showOverlay("menu");
  }
  function closeGame() {
    if (mode === "play") { mode = "paused"; aim = null; showOverlay("paused"); }
    musicSet(false);
    pop.hidden = true; fab.setAttribute("aria-expanded", "false"); fab.focus();
  }
  fab.addEventListener("click", openGame);
  $(".g-close").addEventListener("click", closeGame);
  addEventListener("keydown", e => { if (e.key === "Escape" && !pop.hidden) closeGame(); });
  if (tip) {
    let tipShown = false;
    try { tipShown = sessionStorage.getItem("jogo-tip") === "1"; } catch (e) {}
    if (!tipShown) { setTimeout(() => { if (pop.hidden) tip.hidden = false; }, 2500); setTimeout(() => tip.hidden = true, 14000); }
    tip.addEventListener("click", e => { tip.hidden = true; try { sessionStorage.setItem("jogo-tip", "1"); } catch (er) {} if (!e.target.closest(".play-tip-x")) openGame(); });
  }
  function drawMini(c2, cnv, size, glow = true) {
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, cnv.width, cnv.height);
    const k = cnv.width / size;
    c2.setTransform(k * 1.55 * size / 56, 0, 0, k * 1.55 * size / 56, cnv.width / 2, cnv.height / 2 + 4 * k * size / 56 + Math.sin(now * 3) * 1.5 * k);
    drawFluff(c2, { x: Math.sin(now * 0.9) * 0.8, y: -0.3 }, (now % 4) < 0.12, Math.sin(now * 1.7) * 0.06, { glow });
  }

  // ---------- Entrada ----------
  cv.addEventListener("pointerdown", e => {
    if (mode !== "play" || P.state !== "stuck") return;
    cv.setPointerCapture(e.pointerId);
    if (P.sleep) { P.sleep = false; floater(P.x, P.y - 20, "!", "#fff", 16, 0.6); sfx("wake"); }
    idleT = 0;
    aim = { sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY };
  });
  cv.addEventListener("pointermove", e => { if (aim) { aim.cx = e.clientX; aim.cy = e.clientY; } });
  cv.addEventListener("pointerup", () => { if (aim) launch(); });
  cv.addEventListener("pointercancel", () => aim = null);

  // ---------- Tamanho ----------
  function resize() {
    const el = cv.parentElement, box = { width: el.offsetWidth, height: el.offsetHeight };
    if (box.width < 10 || box.height < 10) return;
    cssW = Math.round(box.width); cssH = Math.round(box.height);
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
    scale = cssW / W; viewH = cssH / scale;
    chunks.clear();
    if (lv) cam = clamp(cam, camMin(), lv.H - viewH);
  }
  new ResizeObserver(resize).observe(cv.parentElement);

  // ---------- Laço ----------
  let visible = true, last = performance.now();
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (!visible && mode === "play") { mode = "paused"; aim = null; musicSet(false); showOverlay("paused"); }
  }, { threshold: 0.25 }).observe(cv);
  document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "play") { mode = "paused"; aim = null; musicSet(false); showOverlay("paused"); } });

  function frame(ts) {
    const dt = Math.min(0.033, (ts - last) / 1000); last = ts; now = ts / 1000;
    if (fabCtx) drawMini(fabCtx, fabCv, 56);
    if (heroCv) drawMini(heroCv.getContext("2d"), heroCv, 80, false);
    if (visible && !pop.hidden) { step(dt); render(); elTime.textContent = fmt(timeMs); }
    requestAnimationFrame(frame);
  }

  resize();
  startLevel(curId);
  updateSoundBtn();
  showOverlay("menu");
  requestAnimationFrame(frame);

  // ganchos para testes
  window.__jogo = {
    sim, step, startLevel, POWER, HAND, CARDS, drawCard, drawStory, cardsGot, checkCards, showOverlay, golds,
    get scale() { return scale; }, set P(v) { P = v; }, get P() { return P; }, get lv() { return lv; },
    set mode(v) { mode = v; }, get mode() { return mode; }, set cam(v) { cam = v; }, get cam() { return cam; },
    set coins(v) { coinsTotal = v; updateHud(); }, get coins() { return coinsTotal; }, set ending(v) { endingSeen = v; }, get bestRun() { return bestRun; }, get endT() { return endT; }
  };
})();
