(() => {
  const nav = document.querySelector(".nav");
  const EN = {
    "foot.by": "Questions or ideas:",
    "free1": "Free",
    "free": "Free + Pro",
    "hero.sub": "Schedule messages, transcribe voice notes, recover deleted messages, save contacts and spy on sales at Shopee and Mercado Livre. All right inside Chrome, in a few clicks.",
    skip: "Skip to content",
    "nav.ext": "Extensions", "nav.faq": "Questions",
    "hero.t": "<span class=\"accent\">Essential</span> extensions for your everyday.",
    "hero.cta": "See the 5 extensions", "hero.proof": "25k people use them · 650+ reviews",
    "ext.t": "The extensions", "ext.add": "Install in Chrome", "ext.new": "New",
    c1: "Schedules messages, auto replies, sequences and Status in WhatsApp Web.",
    c2: "Turns voice notes into text. For when you can't listen.",
    c3: "Shows deleted and edited messages on WhatsApp Web and recovers deleted photos, videos and audio.",
    c4: "Saves everyone who messaged you, all at once.",
    c5: "Shows how much every Shopee and Mercado Livre listing sells, earns and pays out, and works out your profit.",
    r1: "★ 4.3", r2: "★ 5.0", u5k: "5,000 users", u8k: "8,000 users", u10k: "10,000 users", u2k: "2,000 users", pro: "has a PRO plan",
    "promo.t": "Upgrading any extension to the paid version? Use coupon", "promo.copy": "copy", "promo.t2": "and get 10% off.",
    "faq.t": "Questions",
    q1: "Is it free?", a1: "Yes. Every one has a free version you can install and use. If you need more, there's a paid version with extra features and no limits. Coupon MENOS10 takes 10% off any of them.",
    q2: "What happens to my data?", a2: "Extensify doesn't sell your data or use it for anything else. Each extension has its own privacy policy, linked in the footer.",
    q3: "Where does it work?", a3: "In desktop Chrome, and also Edge, Brave and Opera. Four extensions work on WhatsApp Web and one on Shopee and Mercado Livre.",
    q4: "Do I need to keep my computer on?", a4: "On the free WA Scheduler, yes, with WhatsApp Web open. On Pro, you don't need to.",
    q5: "Is it official WhatsApp, Shopee or Mercado Livre software?", a5: "No. Extensify is independent and has no ties to WhatsApp, Meta, Shopee or Mercado Livre.",
    aside: "There's a little critter in the corner of the screen. Go ahead, click it.", "foot.priv": "Privacy:",
    "foot.legal": "© 2026 Extensify. WhatsApp, Chrome, Shopee and Mercado Livre are trademarks of their owners. Extensify is independent.",
    "game.tip": "Play while you wait!", "game.play": "Play"
  };

  // Guarda os textos originais em português
  const PT = {};
  document.querySelectorAll("[data-i18n]").forEach(el => PT[el.dataset.i18n] ??= el.textContent);
  document.querySelectorAll("[data-i18n-html]").forEach(el => PT[el.dataset.i18nHtml] ??= el.innerHTML);

  // Faixa: ícone de cada extensão, clicável, levando para a Chrome Web Store
  const STORE = "https://chromewebstore.google.com/detail/";
  const EXT = {
    sched: { url: STORE + "wa-scheduler/pfffeiaafoehkmfjdnpdmoaikadfgdff", ic: "assets/ic-scheduler.png", name: "WA Scheduler" },
    trans: { url: STORE + "whatsapp-audio-transcribe/knjcfhlcbbkgjfocddahfmhjongelpgk", ic: "assets/ic-transcriber.png", name: "WA Transcriber" },
    view:  { url: STORE + "recover-deleted-messages/ceklhmaklgibacknihbkcookmfiddkeb", ic: "assets/ic-viewonce.png", name: "Recover Deleted Messages" },
    bulk:  { url: STORE + "bulk-contact-saver-for-wh/nloadjiefippecgegockfpioobngphnb", ic: "assets/ic-contacts.png", name: "Bulk Contact Saver" },
    shop:  { url: STORE + "sales-spy-%E2%80%93-shopee-and-me/ldcoobpjhlonpkkklkddeppjmnmhibbp", ic: "assets/ic-shopee.png", name: "Sales Spy – Shopee e Mercado Livre" }
  };
  const STRIP = [
    ["sched", "Agendamento", "Scheduling"], ["trans", "Áudio em texto", "Voice to text"],
    ["view", "Mensagens apagadas", "Deleted messages"], ["bulk", "Salvar contatos", "Save contacts"],
    ["shop", "Lucro por anúncio", "Profit per listing"], ["sched", "Respostas automáticas", "Auto replies"],
    ["view", "Mensagens apagadas", "Deleted messages"], ["sched", "Status agendado", "Scheduled Status"],
    ["shop", "Vendas no Mercado Livre", "Mercado Livre sales"], ["view", "Mensagens editadas", "Edited messages"], ["shop", "Vendas na Shopee", "Shopee sales"]
  ];
  function renderStrip(l) {
    const one = STRIP.map(([k, pt, en]) => `<a class="mq" href="${EXT[k].url}" target="_blank" rel="noopener" title="${EXT[k].name}"><img src="${EXT[k].ic}" alt="${EXT[k].name}" width="24" height="24"><span>${l === "en" ? en : pt}</span></a>`).join("");
    document.getElementById("strip-track").innerHTML = one + one.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" ');
  }

  let lang = "pt";
  const setLang = l => {
    lang = l;
    const d = l === "en" ? EN : PT;
    document.documentElement.lang = l === "en" ? "en" : "pt-BR";
    document.querySelectorAll("[data-i18n]").forEach(el => { const v = d[el.dataset.i18n]; if (v != null) el.textContent = v; });
    document.querySelectorAll("[data-i18n-html]").forEach(el => { const v = d[el.dataset.i18nHtml]; if (v != null) el.innerHTML = v; });
    document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
    renderStrip(l);
    renderTapes(l);
    try { localStorage.setItem("extensify-lang", l); } catch (e) {}
  };
  document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

  // Fitas do cupom (topo e coluna da direita)
  const TAPE = { pt: ["10% OFF EM TODAS AS EXTENSÕES", "CUPOM MENOS10", "TOQUE PARA COPIAR"], en: ["10% OFF ALL EXTENSIONS", "COUPON MENOS10", "TAP TO COPY"] };
  let tapeCopied = false;
  function renderTapes(l) {
    const w = tapeCopied ? [l === "en" ? "COUPON COPIED ✓" : "CUPOM COPIADO ✓", "MENOS10", l === "en" ? "COUPON COPIED ✓" : "CUPOM COPIADO ✓"] : TAPE[l === "en" ? "en" : "pt"];
    const one = w.map(x => `<span class="tape-txt"><img class="tape-ic" src="assets/logo-melt.svg" alt="" width="18" height="23">${x}</span><i class="tape-hz"></i>`).join("");
    document.querySelectorAll(".tape-track").forEach(t => t.innerHTML = (one).repeat(6));
  }
  document.querySelectorAll(".tape").forEach(b => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.code); } catch (e) {}
    tapeCopied = true; renderTapes(lang);
    setTimeout(() => { tapeCopied = false; renderTapes(lang); }, 2000);
  }));

  // Cupom
  document.querySelectorAll(".coupon").forEach(b => b.addEventListener("click", async () => {
    const s = b.querySelector(".copy"), old = s.textContent;
    try { await navigator.clipboard.writeText(b.dataset.code); } catch (e) {}
    s.textContent = lang === "en" ? "copied ✓" : "copiado ✓";
    setTimeout(() => s.textContent = old, 1800);
  }));

  // Borda da navegação ao rolar
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });

  let saved = "pt";
  try { saved = localStorage.getItem("extensify-lang") || (navigator.language.startsWith("pt") ? "pt" : "en"); } catch (e) {}
  setLang(saved);
})();
