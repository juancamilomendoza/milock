(function () {
  const CFG = window.MILOCK_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  // Enlace "?para-ti": selección especial con solo los relojes de entrega inmediata (sin decirlo en la página).
  const PARA_TI = /[?&]para-ti(?:[=&]|$)/.test(location.search);
  let paraTiAll = false;
  const HOLA = PARA_TI ? "Hola MILOCK, vi la selección especial y" : "Hola MILOCK,";
  // Al abrir o recargar, la página empieza arriba (el navegador no recuerda el scroll anterior).
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  scrollTo(0, 0);
  // Google Analytics: eventos de la tienda. No se envía nada en la vista de vendedores ni en ?revisar.
  const NO_TRACK = /[?&](vendedores|revisar)\b/.test(location.search);
  const item = (p) => ({ item_name: p.brand + " " + p.model, item_brand: p.brand, item_variant: p.color || "", item_id: p.ref || "", price: p.price || 0 });
  const gaEvent = (name, params) => { if (!NO_TRACK && window.gtag) gtag("event", name, Object.assign({ seccion: PARA_TI ? "para-ti" : "catalogo" }, params || {})); };
  if (PARA_TI) gaEvent("abrir_seleccion_especial");
  const WA = CFG.whatsapp || "573128544398";
  const wa = (msg) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
  ["wa-top", "wa-foot", "wa-float"].forEach((id) => {
    const a = document.getElementById(id);
    if (a) a.href = wa("Hola MILOCK, quiero información sobre sus relojes.");
  });

  // Decoración del tema de temporada (se activa con "tema" en config.js).
  if (CFG.tema === "halloween") {
    const bat = (x, y, s, d) => `<svg class="bat" style="left:${x}%;top:${y}%;width:${s}px;animation-delay:${d}s" viewBox="0 0 64 32" aria-hidden="true"><path fill="currentColor" d="M32 10c-2-4-1-7-1-7l-2 4c-3-1-6 0-6 0s1 3 3 5c-6-3-14-2-19 3 4-1 8 1 9 4 2-3 6-3 8-1 1-3 4-4 6-3 1 3 2 5 2 5s1-2 2-5c2-1 5 0 6 3 2-2 6-2 8 1 1-3 5-5 9-4-5-5-13-6-19-3 2-2 3-5 3-5s-3-1-6 0l-2-4s1 3-1 7z"/></svg>`;
    const pumpkin = `<svg class="pumpkin" viewBox="0 0 64 60" aria-hidden="true"><path d="M30 6c0-4 4-6 7-5-3 2-4 4-4 8z" fill="#5b7a2e"/><ellipse cx="32" cy="36" rx="28" ry="22" fill="#ff7a1a"/><ellipse cx="32" cy="36" rx="12" ry="22" fill="#ff8f3d"/><path d="M18 30l6 6h-8zM46 30l-6 6h8zM20 46c6 5 18 5 24 0l-4 1-2-3-3 3-3-3-3 3-3-3-2 3z" fill="#2a1200"/></svg>`;
    const hero = document.querySelector(".hero");
    if (hero) {
      hero.insertAdjacentHTML("afterbegin", `<div class="hw-deco" aria-hidden="true"><div class="moon"></div>${bat(56, 12, 70, 0)}${bat(70, 34, 48, 1.2)}${bat(84, 20, 60, 2.1)}${bat(62, 66, 40, .6)}</div>`);
      // Logos en blanco y negro durante Halloween.
      document.querySelectorAll('img[src$="logo-vertical-oscuro.png"]').forEach((img) => { img.src = "assets/logos/logo-vertical-blanco.png"; });
      const eb = hero.querySelector(".eyebrow");
      if (eb) eb.textContent = "Especial Halloween · Cali, Colombia";
      const ctas = hero.querySelector(".ctas");
      if (ctas) ctas.insertAdjacentHTML("afterend", `<div class="hw-pumpkins" aria-hidden="true">${pumpkin}${pumpkin}${pumpkin}</div>`);
    }
    document.body.insertAdjacentHTML("afterbegin", `<div class="hw-banner">${pumpkin}<span>Temporada de Halloween en MILOCK · Escríbenos y te asesoramos por WhatsApp</span>${pumpkin}</div>`);
  }


  const fmt = (n) => "$" + n.toLocaleString("es-CO");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function light(hex) {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    const n = parseInt(f, 16);
    return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150;
  }

  // Ilustración de reloj para productos sin foto.
  function watchSVG(p) {
    const dial = p.dial || "#24364a", strap = p.strap || "#3a3d41";
    const ink = light(dial) ? "#2B4250" : "#E9EDF0";
    const hand = light(dial) ? "#1F2F3A" : "#F3F5F6";
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30 * Math.PI) / 180, r1 = i % 3 ? 33 : 30, r2 = 37;
      return `<line x1="${50 + r1 * Math.sin(a)}" y1="${50 - r1 * Math.cos(a)}" x2="${50 + r2 * Math.sin(a)}" y2="${50 - r2 * Math.cos(a)}" stroke="${ink}" stroke-width="${i % 3 ? 1.4 : 2.6}" stroke-linecap="round"/>`;
    }).join("");
    const caseShape = p.round === false
      ? `<rect x="7" y="7" width="86" height="86" rx="26" fill="#2a2c2f"/><polygon points="50,12 84,28 88,50 84,72 50,88 16,72 12,50 16,28" fill="#3a3d41"/><circle cx="50" cy="50" r="39" fill="${dial}"/>`
      : `<circle cx="50" cy="50" r="44" fill="#c7ccd0"/><circle cx="50" cy="50" r="41" fill="#8a9298"/><circle cx="50" cy="50" r="39" fill="${dial}"/>`;
    return `<svg viewBox="0 -40 100 180" role="img" aria-label="Ilustración del ${esc(p.brand)} ${esc(p.model)}">
      <rect x="32" y="-40" width="36" height="52" rx="4" fill="${strap}"/>
      <rect x="32" y="88" width="36" height="52" rx="4" fill="${strap}"/>
      ${caseShape}${ticks}
      <rect x="93" y="46" width="5" height="8" rx="1.5" fill="#8a9298"/>
      <text x="50" y="35" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="5.5" font-weight="700" letter-spacing=".6" fill="${hand}" opacity=".85">${esc(p.brand.toUpperCase())}</text>
      <line x1="50" y1="50" x2="50" y2="27" stroke="${hand}" stroke-width="2.4" stroke-linecap="round" transform="rotate(305 50 50)"/>
      <line x1="50" y1="50" x2="50" y2="20" stroke="${hand}" stroke-width="1.6" stroke-linecap="round" transform="rotate(60 50 50)"/>
      <line x1="50" y1="56" x2="50" y2="18" stroke="#E4B54D" stroke-width=".8" stroke-linecap="round" transform="rotate(160 50 50)"/>
      <circle cx="50" cy="50" r="2.2" fill="#E4B54D"/>
    </svg>`;
  }

  // --- Google Sheet (CSV publicado) ---
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim()));
  }

  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
  const BF = Math.max(0, Math.min(90, +CFG.blackFriday || 0));
  const COLS = { marca: "brand", modelo: "model", referencia: "ref", ref: "ref", precio: "price", diasdeentrega: "days", dias: "days", entrega: "days", tiempodeentrega: "days", genero: "gender", para: "gender", mecanismo: "movement", material: "material", correa: "material", materialdelpulso: "material", pulso: "material", materialdelacaja: "caseMaterial", caja: "caseMaterial", color: "color", descripcion: "desc", movimiento: "movement", tipo: "movement", video: "video", foto: "photo", imagen: "photo", disponible: "available", etiqueta: "tag", estado: "condition", condicion: "conditionNote", top: "top", entregainmediata: "immediate", inmediata: "immediate", inmediato: "immediate", destacado: "featured", destacados: "featured", destacar: "featured", descuento: "discount", dcto: "discount", oferta: "discount", preciovendedores: "sellerPrice", preciovendedor: "sellerPrice", preciodevendedor: "sellerPrice", preciodevendedores: "sellerPrice", preciominimo: "sellerPrice", preventa: "presale", reserva: "presale", reservar: "presale", proximamente: "presale" };

  // Convierte enlaces de Google Drive a una imagen directa.
  function photoUrl(u) {
    u = (u || "").trim();
    const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
    // Sin tamaño, Google entrega la foto reducida; "=w2000" pide la versión grande para la ficha.
    if (m) return "https://lh3.googleusercontent.com/d/" + m[1] + "=w2000";
    if (/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(u)) return u + "=w2000";
    return u;
  }

  // Muchas fotos traen espacio transparente de más hacia un lado. Se recorta ese borde
  // para que el reloj quede centrado. Si el servidor de la foto no lo permite, se deja la foto tal cual.
  const trimCache = new Map();
  function trimmed(src) {
    if (!trimCache.has(src)) trimCache.set(src, new Promise((ok) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => { try { ok(trimImage(im)); } catch (e) { ok(null); } };
      im.onerror = () => ok(null);
      im.src = src;
    }));
    return trimCache.get(src);
  }
  function trimImage(im) {
    const W = im.naturalWidth, H = im.naturalHeight, k = Math.min(1, 240 / Math.max(W, H));
    const w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(im, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    let l = w, t = h, r = -1, b = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 12) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; }
    }
    if (r < 0) return null;
    l = Math.max(0, l - 1); t = Math.max(0, t - 1); r = Math.min(w - 1, r + 1); b = Math.min(h - 1, b + 1);
    if (l === 0 && t === 0 && r === w - 1 && b === h - 1) return null;
    const sx = l / k, sy = t / k, sw = (r - l + 1) / k, sh = (b - t + 1) / k, m = Math.min(1, 1800 / Math.max(sw, sh));
    const o = document.createElement("canvas");
    o.width = Math.round(sw * m); o.height = Math.round(sh * m);
    const oc = o.getContext("2d");
    oc.imageSmoothingQuality = "high";
    oc.drawImage(im, sx, sy, sw, sh, 0, 0, o.width, o.height);
    return o.toDataURL("image/webp", 0.95);
  }
  function centerImages(root) {
    root.querySelectorAll("img[data-trim]").forEach((img) => {
      const src = img.getAttribute("src");
      const go = () => trimmed(src).then((u) => { if (u && img.getAttribute("src") === src) img.src = u; });
      if (img.complete && img.naturalWidth) go(); else img.addEventListener("load", go, { once: true });
    });
  }

  function fromSheet(text) {
    const [header, ...rows] = parseCSV(text);
    LAST_HEADER = header;
    // Acepta variaciones del encabezado como "Videos", "Link del video" o "Fotos".
    const keys = header.map((h) => { const n = norm(h); return COLS[n] || (/video/.test(n) ? "video" : /foto|imagen/.test(n) ? "photo" : undefined); });
    return rows.map((r) => {
      const p = {};
      // Si dos columnas apuntan al mismo dato (por ejemplo "Video" y "Link del video"), se juntan en vez de pisarse.
      keys.forEach((k, i) => { const v = (r[i] || "").trim(); if (k && v) p[k] = p[k] ? p[k] + "\n" + v : v; });
      p.price = parseInt((p.price || "").replace(/[^\d]/g, ""), 10) || 0;
      // Precio mínimo para vendedores: solo se muestra en la vista ?vendedores.
      p.sellerPrice = parseInt((p.sellerPrice || "").replace(/[^\d]/g, ""), 10) || 0;
      // Descuento en %: acepta "20", "20%" o "0,2". El precio mostrado ya va rebajado.
      let d = parseFloat((p.discount || "").replace(",", ".").replace(/[^\d.]/g, "")) || 0;
      if (d > 0 && d < 1 && !/%/.test(p.discount)) d *= 100;
      p.discount = d > 0 && d < 100 && p.price ? Math.round(d) : 0;
      p.listPrice = p.price;
      if (p.discount) p.price = Math.round(p.price * (1 - p.discount / 100));
      // Varias fotos en la misma celda: una por línea, o separadas por coma, espacio o punto y coma.
      p.photos = (p.photo || "").split(/[\s,;|]+/).map(photoUrl).filter(Boolean);
      p.photo = p.photos[0] || "";
      // Varios videos en la misma celda, igual que las fotos.
      p.videoRaw = p.video || "";
      // Solo enlaces o nombres de archivo de video (.mp4, .mov, .webm); se ignora texto suelto.
      p.videos = (p.video || "").split(/[\s,;|]+/).map((v) => v.trim())
        .map((v) => !/^https?:\/\//i.test(v) && /^(www\.|m\.)?(youtube\.com|youtu\.be|drive\.google\.com|instagram\.com|tiktok\.com|vimeo\.com)\//i.test(v) ? "https://" + v : v)
        .filter((v) => /^https?:\/\//i.test(v) || /\.(mp4|m4v|mov|webm)$/i.test(v));
      p.video = p.videos[0] || "";
      p.gender = p.gender || "Unisex";
      p.movement = movementName(p.movement);
      const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
      p.material = cap(p.material);
      p.caseMaterial = cap(p.caseMaterial);
      p.color = cap(p.color);
      const av = norm(p.available || "si");
      p.soldOut = av === "no" || av === "agotado";
      const im = norm(p.immediate || "");
      p.immediate = !!im && im !== "no";
      // Estado: "Nuevo" o "Usado" (acepta "Nueva", "Usada"); vacío cuenta como nuevo.
      p.conditionRaw = p.condition || "";
      const cn = norm(p.condition || "");
      p.condition = /^usad/.test(cn) ? "usado" : "nuevo";
      const tp = norm(p.top || "");
      p.top = !!tp && tp !== "no";
      const ft = norm(p.featured || "");
      p.featured = !!ft && ft !== "no";
      // Preventa: relojes que se pueden reservar antes de tenerlos. Se ofrecen aunque "Disponible" diga no.
      const pv = norm(p.presale || "");
      p.presale = !!pv && pv !== "no";
      if (p.presale) p.soldOut = false;
      // Black Friday (config.js -> blackFriday): % adicional sobre el precio ya rebajado, solo en los relojes de
      // entrega inmediata. En la página se muestra como "Black Friday", nunca como entrega inmediata.
      if (BF && p.immediate && !p.soldOut && p.price) {
        p.bf = true;
        p.price = Math.round(p.price * (1 - BF / 100));
        p.discount = Math.round(100 * (1 - p.price / p.listPrice));
      }
      return p;
    }).map((p) => { if (!p.model) p.model = p.ref || ""; return p; })
      .filter((p) => p.brand && p.model).map((p, _, all) => {
      // Une marcas escritas distinto ("CASIO", "casio ") bajo el primer nombre que aparece.
      p.brand = all.find((o) => norm(o.brand) === norm(p.brand)).brand;
      if (p.material) p.material = all.find((o) => norm(o.material || "") === norm(p.material)).material;
      return p;
    });
  }

  // "automatico", "AUTOMÁTICO" -> "Automático"; "pila", "cuarzo", "batería" -> "Pila"
  function movementName(v) {
    const n = norm(v || "");
    if (!n) return "";
    if (n.startsWith("auto")) return "Automático";
    if (n.startsWith("pila") || n.startsWith("cuarzo") || n.startsWith("bateria") || n === "quartz") return "Pila";
    if (n.startsWith("solar") || n.includes("ecodrive")) return "Solar";
    v = v.trim(); return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
  }

  // --- Catálogo ---
  let PRODUCTS = [], active = "Todas", gender = "Todos", movement = "Todos", material = "Todos";
  const chips = document.getElementById("chips"), grid = document.getElementById("grid"), q = document.getElementById("q");

  function renderChips() {
    const brands = ["Todas", ...new Set(PRODUCTS.map((p) => p.brand))];
    chips.innerHTML = brands.map((b) => `<button class="chip" type="button" aria-pressed="${b === active}" data-b="${esc(b)}">${esc(b)}</button>`).join("");
  }
  chips.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    active = b.dataset.b;
    chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.b === active));
    render();
  });
  q.addEventListener("input", render);
  // Filtro "Top": solo los relojes con Sí en la columna Top. El botón aparece si hay al menos uno.
  // Filtro Nuevos / Usados: aparece solo si en la hoja hay de los dos.
  let estado = "Todos";
  const estadoEl = document.getElementById("estado");
  estadoEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-e]"); if (!b) return;
    estado = b.dataset.e;
    estadoEl.querySelectorAll("[data-e]").forEach((c) => c.setAttribute("aria-pressed", c.dataset.e === estado));
    render();
  });
  let onlyTop = false, onlyPre = false, onlyBf = false, onlyGift = false;
  // Sección "El mejor regalo" (config.js: regalo: true): relojes con Entrega inmediata, sin decir "inmediata" en público.
  const GIFT_ON = !!CFG.regalo;
  const isGift = (p) => GIFT_ON && p.immediate && !p.soldOut && !p.presale;
  const giftChip = document.getElementById("gift-chip");
  giftChip.addEventListener("click", () => { onlyGift = !onlyGift; giftChip.setAttribute("aria-pressed", onlyGift); render(); });
  const bfChip = document.getElementById("bf-chip");
  bfChip.addEventListener("click", () => { onlyBf = !onlyBf; bfChip.setAttribute("aria-pressed", onlyBf); render(); });
  const preChip = document.getElementById("pre-chip");
  preChip.addEventListener("click", () => { onlyPre = !onlyPre; preChip.setAttribute("aria-pressed", onlyPre); render(); });
  const topChip = document.getElementById("top-chip");
  topChip.addEventListener("click", () => { onlyTop = !onlyTop; topChip.setAttribute("aria-pressed", onlyTop); render(); });
  const genderEl = document.getElementById("gender");
  genderEl.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    gender = b.dataset.g;
    genderEl.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.g === gender));
    render();
  });
  const movementEl = document.getElementById("movement");
  movementEl.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    movement = b.dataset.m;
    movementEl.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.m === movement));
    render();
  });
  function renderMovement() {
    const kinds = [...new Set(PRODUCTS.map((p) => p.movement).filter(Boolean))];
    document.getElementById("g-movement").hidden = kinds.length < 2;
    movementEl.innerHTML = ["Todos", ...kinds].map((k) => `<button class="chip" type="button" aria-pressed="${k === movement}" data-m="${esc(k)}">${esc(k)}</button>`).join("");
  }
  const matchMovement = (p) => movement === "Todos" || p.movement === movement;
  const materialEl = document.getElementById("material");
  materialEl.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    material = b.dataset.m;
    materialEl.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.m === material));
    render();
  });
  function renderMaterial() {
    const kinds = [...new Set(PRODUCTS.map((p) => p.material).filter(Boolean))];
    document.getElementById("g-material").hidden = kinds.length < 2;
    materialEl.innerHTML = ["Todos", ...kinds].map((k) => `<button class="chip" type="button" aria-pressed="${k === material}" data-m="${esc(k)}">${esc(k)}</button>`).join("");
  }
  const matchMaterial = (p) => material === "Todos" || p.material === material;
  // "Unisex", "Ambos" o "Caballero y Dama" aparecen en los dos filtros.
  const isUnisex = (g) => { const n = norm(g || "unisex"); return n === "unisex" || n === "ambos" || (n.includes("caballero") && n.includes("dama")); };
  const matchGender = (p) => gender === "Todos" || isUnisex(p.gender) || norm(p.gender) === norm(gender);

  // --- Videos: archivo en la carpeta videos/, YouTube (y Shorts), Google Drive, Instagram, TikTok o Vimeo ---
  const PLAY = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`;
  function videoInfo(v) {
    let m = v.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return { embed: `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0&playsinline=1&modestbranding=1`,
      thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`, vertical: /shorts\//.test(v) };
    m = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
    if (m) return { embed: `https://drive.google.com/file/d/${m[1]}/preview`, thumb: `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800`, vertical: true, fit: true, direct: [`https://drive.usercontent.google.com/download?id=${m[1]}&export=download&confirm=t`, `https://drive.google.com/uc?export=download&id=${m[1]}`] };
    m = v.match(/instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]+)/);
    if (m) return { embed: `https://www.instagram.com/${m[1] === "p" ? "p" : "reel"}/${m[2]}/embed`, vertical: true, social: true };
    m = v.match(/tiktok\.com\/.*video\/(\d+)/);
    if (m) return { embed: `https://www.tiktok.com/embed/v2/${m[1]}`, vertical: true, social: true };
    m = v.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return { embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1`, vertical: false };
    return { file: /^https?:\/\//.test(v) ? v : "videos/" + v.replace(/^\/?(videos\/)?/, "") };
  }
  function videoHTML(v) {
    const info = videoInfo(v);
    if (info.file) return `<video src="${esc(info.file)}" controls autoplay playsinline></video>`;
    // Sin barras de desplazamiento: el marco de Instagram/TikTok es lo bastante alto para el video y sus botones.
    return `<iframe src="${esc(info.embed)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write" allowfullscreen title="Video" scrolling="no"></iframe>`;
  }
  // Miniatura del video: imagen del servicio, primer cuadro del archivo o la foto del reloj.
  function videoThumb(v, p) {
    const info = videoInfo(v);
    if (info.file) return `<video src="${esc(info.file)}#t=0.5" muted playsinline preload="metadata"></video>`;
    if (info.thumb) return `<img src="${esc(info.thumb)}" alt="" loading="lazy" onerror="this.remove()">`;
    return p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : "";
  }

  // --- Sala de video: pantalla completa oscura, con el reloj y sus botones debajo ---
  const cine = document.getElementById("cine");
  let cineP = null, cineI = 0;
  function openCine(p, i) {
    cineP = p;
    cine.querySelector(".cine-bg").style.backgroundImage = p.photo ? `url("${p.photo.replace(/"/g, "%22")}")` : "";
    $("cine-brand").textContent = p.brand + (p.ref ? " · Ref. " + p.ref : "");
    $("cine-title").textContent = p.model + (p.color ? " · " + p.color : "");
    $("cine-price").innerHTML = p.soldOut ? "Agotado" : priceHTML(p);
    $("cine-add").hidden = p.soldOut;
    $("cine-wa").href = wa(p.soldOut ? `Hola MILOCK, vi que el ${p.brand} ${p.model} está agotado. ¿Me avisan cuando vuelva?` : orderMsg(p));
    $("cine-wa").textContent = waText(p);
    const many = p.videos.length > 1;
    $("cine-prev").hidden = $("cine-next").hidden = !many;
    $("cine-list").innerHTML = many ? p.videos.map((v, j) => `<button type="button" data-cv="${j}" aria-label="Video ${j + 1}">${videoThumb(v, p)}<span>${PLAY}</span></button>`).join("") : "";
    if (!cine.open) cine.showModal();
    gaEvent("ver_video", { currency: "COP", value: p.price || 0, items: [item(p)] });
    cineGo(i || 0);
  }
  function cineGo(i) {
    const n = cineP.videos.length;
    cineI = (i + n) % n;
    const v = cineP.videos[cineI], info = videoInfo(v);
    const stage = $("cine-stage");
    stage.className = "cine-stage " + (info.file ? "is-file" : info.vertical ? "is-vertical" : "is-wide") + (info.social ? " is-social" : "");
    stage.style.aspectRatio = "";
    // Drive: primero se intenta el reproductor propio del navegador (botones de pausa, adelantar y pantalla completa,
    // centrado y del tamaño real del video). Si Drive no entrega el archivo, se usa su reproductor de vista previa.
    if (info.direct) {
      stage.className = "cine-stage is-file";
      stage.innerHTML = `<video controls autoplay playsinline preload="auto">${info.direct.map((u) => `<source src="${esc(u)}">`).join("")}</video>`;
      const vid = stage.querySelector("video");
      const srcs = vid.querySelectorAll("source");
      let done = false;
      const fallback = () => {
        if (done || cineP.videos[cineI] !== v || !cine.open) return;
        done = true;
        stage.className = "cine-stage is-drive";
        stage.innerHTML = videoHTML(v);
      };
      vid.addEventListener("loadedmetadata", () => { done = true; });
      // Con varias fuentes el error llega en la última que falla.
      srcs[srcs.length - 1].addEventListener("error", fallback);
      setTimeout(fallback, 7000);
    } else {
      drivePreview(stage, v, info);
    }
    $("cine-count").textContent = n > 1 ? `${cineI + 1} / ${n}` : "";
    $("cine-list").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", j === cineI));
  }
  function drivePreview(stage, v, info) {
    stage.innerHTML = videoHTML(v);
    // Drive no avisa la forma del video: se toma de su miniatura para que el marco quede justo, sin franjas.
    if (info.fit) {
      const im = new Image();
      im.onload = () => {
        if (cineP.videos[cineI] !== v || !im.naturalWidth) return;
        const r = im.naturalWidth / im.naturalHeight;
        stage.classList.toggle("is-vertical", r < 1);
        stage.classList.toggle("is-wide", r >= 1);
        stage.style.aspectRatio = `${im.naturalWidth} / ${im.naturalHeight}`;
      };
      im.src = info.thumb;
    }
  }
  $("cine-prev").addEventListener("click", () => cineGo(cineI - 1));
  $("cine-next").addEventListener("click", () => cineGo(cineI + 1));
  $("cine-list").addEventListener("click", (e) => { const b = e.target.closest("[data-cv]"); if (b) cineGo(+b.dataset.cv); });
  $("cine-close").addEventListener("click", () => cine.close());
  $("cine-add").addEventListener("click", (e) => { if (cineP) addToCart(cineP, e.currentTarget); });
  cine.addEventListener("click", (e) => { if (e.target === cine || e.target.classList.contains("cine-wrap")) cine.close(); });
  cine.addEventListener("keydown", (e) => {
    if (!cineP || cineP.videos.length < 2) return;
    if (e.key === "ArrowLeft") cineGo(cineI - 1);
    if (e.key === "ArrowRight") cineGo(cineI + 1);
  });
  cine.addEventListener("close", () => { $("cine-stage").innerHTML = ""; });

  // En computador, al pasar el mouse por una tarjeta con video subido como archivo, se ve un adelanto sin sonido.
  function cardPreviews(root) {
    if (!matchMedia("(hover: hover)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.querySelectorAll(".img[data-prev]").forEach((box) => {
      let vid;
      box.addEventListener("mouseenter", () => {
        vid = document.createElement("video");
        Object.assign(vid, { src: box.dataset.prev, muted: true, loop: true, playsInline: true, autoplay: true });
        vid.className = "prev";
        vid.addEventListener("playing", () => vid.classList.add("on"));
        box.appendChild(vid);
      });
      box.addEventListener("mouseleave", () => { if (vid) vid.remove(); vid = null; });
    });
  }

  // --- Ficha de detalle (foto o video, características y descripción) ---
  const modal = document.getElementById("video-modal"), media = document.getElementById("vm-media");
  let current = null;
  // Galería de la ficha: fotos y, si hay, el video como última miniatura.
  let slides = [], slide = 0;
  function showSlide(i) {
    slide = (i + slides.length) % slides.length;
    const s = slides[slide];
    media.classList.toggle("is-video", s.type === "video");
    media.innerHTML = s.type === "video" ? `<button class="vposter" type="button" data-cine="${s.i}" aria-label="Reproducir video">${videoThumb(current.videos[s.i], current)}<span class="vbig">${PLAY}</span><span class="vlabel">Ver video${current.videos.length > 1 ? " " + (s.i + 1) : ""}</span></button>`
      : s.type === "photo" ? `<img data-trim src="${esc(s.src)}" alt="${esc(current.brand + " " + current.model)}">` : watchSVG(current);
    centerImages(media);
    $("vm-thumbs").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", j === slide));
  }
  function showMedia(p, video) {
    slides = (p.photos && p.photos.length ? p.photos.map((src) => ({ type: "photo", src })) : [{ type: "svg" }]);
    p.videos.forEach((v, i) => slides.push({ type: "video", i }));
    const many = slides.length > 1;
    $("vm-prev").hidden = $("vm-next").hidden = $("vm-thumbs").hidden = !many;
    $("vm-thumbs").innerHTML = many ? slides.map((s, j) => `<button type="button" data-s="${j}" aria-label="${s.type === "video" ? "Ver video " + (s.i + 1) : "Ver foto " + (j + 1)}">${
      s.type === "photo" ? `<img data-trim src="${esc(s.src)}" alt="" loading="lazy">` : s.type === "video" ? `${videoThumb(p.videos[s.i], p)}<span class="tplay">${PLAY}</span>` : ""}</button>`).join("") : "";
    centerImages($("vm-thumbs"));
    showSlide(0);
  }
  $("vm-prev").addEventListener("click", () => showSlide(slide - 1));
  $("vm-next").addEventListener("click", () => showSlide(slide + 1));
  $("vm-thumbs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) showSlide(+b.dataset.s); });
  modal.addEventListener("keydown", (e) => {
    if (slides.length < 2) return;
    if (e.key === "ArrowLeft") showSlide(slide - 1);
    if (e.key === "ArrowRight") showSlide(slide + 1);
  });
  const svPrice = (p) => SELLER && p.sellerPrice ? `<span class="sv-price">Precio vendedores <b>${fmt(p.sellerPrice)}</b></span>` : "";
  function openDetail(p, video) {
    current = p;
    gaEvent("view_item", { currency: "COP", value: p.price || 0, items: [item(p)] });
    showMedia(p, video && p.video);
    $("vm-brand").innerHTML = esc(p.brand) + (p.movement ? ` · <span class="mov">${esc(p.movement)}</span>` : "");
    $("vm-title").textContent = p.model;
    $("vm-price").innerHTML = priceHTML(p) + svPrice(p);
    $("vm-eta").innerHTML = eta(p.days) + (p.presale ? presaleNote : "");
    const specs = [["Referencia", p.ref], ["Color", p.color], ["Para", p.gender],
      ["Estado", p.conditionRaw || p.condition === "usado" ? (p.condition === "usado" ? "Usado" : "Nuevo") : ""],
      ["Mecanismo", p.movement], ["Material de la caja", p.caseMaterial], ["Material del pulso", p.material]].filter((s) => s[1]);
    $("vm-orig-t").textContent = p.condition === "usado" ? "Original · usado" : "Producto original";
    // La condición (solo usados) va justo debajo del sello.
    const cond = p.condition === "usado" ? (p.conditionNote || "") : "";
    $("vm-cond").textContent = cond;
    $("vm-cond").hidden = !cond;
    $("vm-specs").innerHTML = specs.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
    $("vm-specs").hidden = !specs.length;
    $("vm-desc").textContent = p.desc || "";
    const w = $("vm-wa");
    w.href = wa(p.soldOut ? `Hola MILOCK, vi que el ${p.brand} ${p.model} está agotado. ¿Me avisan cuando vuelva?` : orderMsg(p));
    w.textContent = waText(p);
    $("vm-add").hidden = p.soldOut;
    modal.showModal();
  }
  function closeDetail() { media.innerHTML = ""; if (modal.open) modal.close(); }
  modal.addEventListener("close", () => { if (/[?&]reloj=/.test(location.search)) history.replaceState(null, "", location.pathname + location.search.replace(/[?&]reloj=[^&]*/, "").replace(/^&/, "?")); });

  // Compartir: cada reloj tiene su propio enlace (?reloj=marca-modelo-ref-color) que abre la página con ese reloj.
  const slug = (p) => [p.brand, p.model, p.ref, p.color].filter(Boolean).join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // r/<enlace>/ es una página fija con la foto del reloj para la vista previa de WhatsApp (la crea scripts/vistas_previas.py).
  const shareURL = (p) => location.origin + location.pathname.replace(/[^/]*$/, "") + "r/" + slug(p) + "/";
  $("vm-share").addEventListener("click", async () => {
    const p = current; if (!p) return;
    const url = shareURL(p), title = `${p.brand} ${p.model}`, text = `Mira este reloj en MILOCK: ${title}`;
    gaEvent("share", { method: navigator.share ? "menu" : "copiar", item_id: slug(p), items: [item(p)] });
    if (navigator.share) { try { await navigator.share({ title, text, url }); } catch (e) {} return; }
    const lbl = $("vm-share-t");
    try { await navigator.clipboard.writeText(url); lbl.textContent = "¡Enlace copiado!"; }
    catch (e) { prompt("Copia este enlace:", url); }
    setTimeout(() => { lbl.textContent = "Compartir"; }, 2200);
  });
  function openShared() {
    const m = location.search.match(/[?&]reloj=([^&]+)/); if (!m) return;
    const want = decodeURIComponent(m[1]).toLowerCase();
    const p = PRODUCTS.find((x) => slug(x) === want) || PRODUCTS.find((x) => want.startsWith(slug({ brand: x.brand, model: x.model, ref: x.ref })));
    if (!p) return;
    gaEvent("abrir_enlace_reloj", { item_id: want, items: [item(p)] });
    openDetail(p);
  }
  $("vm-close").addEventListener("click", closeDetail);
  media.addEventListener("click", (e) => { const b = e.target.closest("[data-cine]"); if (b && current) openCine(current, +b.dataset.cine); });
  modal.addEventListener("click", (e) => { if (e.target === modal) closeDetail(); });
  modal.addEventListener("close", () => { media.innerHTML = ""; });
  grid.addEventListener("click", (e) => {
    const v = e.target.closest("[data-v]");
    if (v) { const p = SHOWN[+v.dataset.v]; if (p) openCine(p, 0); return; }
    const add = e.target.closest("[data-add]");
    if (add) { const p = SHOWN[+add.dataset.add]; if (p) addToCart(p, add); return; }
    const b = e.target.closest("[data-i]"); if (!b) return;
    const p = SHOWN[+b.dataset.i]; if (!p) return;
    openDetail(p, b.classList.contains("play"));
  });

  const waText = (p) => p.soldOut ? "Avísame cuando llegue" : p.presale ? "Reservar por WhatsApp" : "Pedir por WhatsApp";
  const presaleNote = `<span class="pre-note">Reserva exclusiva: asegura el tuyo hoy, antes de que llegue a la vitrina.</span>`;
  const orderMsg = (p) => p.presale ? `${HOLA} quiero reservar el ${p.brand} ${p.model}${p.ref ? " (Ref. " + p.ref + ")" : ""}${p.color ? " color " + p.color.toLowerCase() : ""}${p.price ? " de " + fmt(p.price) : ""}${p.discount ? " (con el " + p.discount + "% de descuento" + (p.bf ? " Black Week" : "") + ")" : ""} que está en preventa. ¿Cómo hago la reserva?` : `${HOLA} me interesa el ${p.brand} ${p.model}${p.condition === "usado" ? " usado" : ""}${p.ref ? " (Ref. " + p.ref + ")" : ""}${p.price ? " de " + fmt(p.price) : ""}${p.discount ? " (con el " + p.discount + "% de descuento" + (p.bf ? " Black Week" : "") + ")" : ""}. ¿Me das más información?`;
  function eta(d) {
    if (!d) return "";
    const icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
    if (/inmediat/i.test(d)) return `<span class="eta now">${icon}Entrega inmediata</span>`;
    return `<span class="eta">${icon}${esc(d)}${/^[\d\s–-]+$/.test(d) ? " días" : ""}</span>`;
  }
  const offBadge = (p) => !p.discount || p.soldOut ? "" : p.bf ? `<span class="off bf"><small>Black Week</small>-${p.discount}%</span>` : `<span class="off">-${p.discount}%</span>`;
  const priceHTML = (p) => !p.price ? "Consultar"
    : fmt(p.price) + (p.discount ? ` <s class="was">${fmt(p.listPrice)}</s>` : "");
  const isLast = (t) => /ultimaunidad|ultimasunidades/.test(norm(t || ""));
  const CHECK = {
    destacado: (p) => p.featured,
    inmediata: (p) => p.immediate,
    maspedido: (p) => /maspedid/.test(norm(p.tag || "")),
    ultimaunidad: (p) => isLast(p.tag),
    top: (p) => p.top,
  };
  const RULES = (CFG.orden || ["destacado + inmediata", "destacado", "maspedido + inmediata", "maspedido", "ultimaunidad", "top"])
    .map((r) => String(r).split("+").map(norm).filter(Boolean));
  let SHOWN = [];
  function card(p, i) {
    const img = p.photo ? `<img data-trim src="${esc(p.photo)}" alt="${esc(p.brand + " " + p.model)}" loading="lazy">` : watchSVG(p);
    const count = p.photos && p.photos.length > 1 ? `<span class="pcount">${p.photos.length} fotos</span>` : "";
    const tag = p.soldOut ? "Agotado" : p.presale ? "Preventa" : p.tag;
    const sv = SELLER ? `<span class="sv-badge ${p.immediate ? "yes" : "no"}">${p.immediate ? "Entrega inmediata" : "Sin stock inmediato"}</span>` : "";
    const msg = orderMsg(p);
    const play = p.videos.length ? `<button class="play" type="button" data-v="${i}" aria-label="Ver video del ${esc(p.brand + " " + p.model)}">${PLAY}${p.videos.length > 1 ? p.videos.length + " videos" : "Ver video"}</button>` : "";
    const file = p.videos.map(videoInfo).find((x) => x.file);
    return `<article class="card${p.soldOut ? " agotado" : ""}${p.bf ? " is-bf" : ""}">
      ${sv}<div class="img" data-i="${i}"${file ? ` data-prev="${esc(file.file)}"` : ""}>${tag ? `<span class="tag${isLast(tag) ? " last" : ""}${p.presale ? " pre" : ""}">${esc(tag)}</span>` : ""}${p.condition === "usado" ? `<span class="used">Usado</span>` : ""}${offBadge(p)}${img}${count}${play}</div>
      <div class="body">
        <div class="brandname">${esc(p.brand)}${p.movement ? ` · <span class="mov">${esc(p.movement)}</span>` : ""}</div>
        <h3 data-i="${i}">${esc(p.model)}</h3>
        ${p.ref || p.color ? `<div class="ref">${[p.color, p.ref && "Ref. " + p.ref].filter(Boolean).map(esc).join(" · ")}</div>` : ""}
        <div class="row">
          <span class="price">${priceHTML(p)}${svPrice(p)}</span>
          ${eta(p.days)}
        </div>
        <button class="more" type="button" data-i="${i}">Ver detalles</button>
        ${p.soldOut ? "" : `<button class="btn btn-line add" type="button" data-add="${i}">Agregar al carrito</button>`}
        <a class="btn btn-gold" target="_blank" rel="noopener" href="${wa(p.soldOut ? `Hola MILOCK, vi que el ${p.brand} ${p.model} está agotado. ¿Me avisan cuando vuelva?` : msg)}">${waText(p)}</a>
      </div>
    </article>`;
  }

  // --- Panel de filtros plegable y orden por precio ---
  const panel = document.getElementById("filter-panel"), toggle = document.getElementById("filter-toggle");
  const sortEl = document.getElementById("sort");
  toggle.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute("aria-expanded", !panel.hidden);
  });
  sortEl.addEventListener("change", render);
  document.getElementById("filter-clear").addEventListener("click", () => {
    active = "Todas"; movement = "Todos"; material = "Todos";
    renderChips(); renderMovement(); renderMaterial(); render();
  });
  function updateCount() {
    const n = (active !== "Todas") + (movement !== "Todos") + (material !== "Todos");
    const c = document.getElementById("filter-count");
    c.hidden = !n; c.textContent = n;
  }

  // --- Paginación: 12, 24 o 48 relojes por página (múltiplos de 2, 3 y 4 columnas) (se recuerda en el navegador) ---
  let page = 1, perPage = 24;
  try { perPage = [12, 24, 48].includes(+localStorage.getItem("milock-por-pagina")) ? +localStorage.getItem("milock-por-pagina") : 24; } catch (e) {}
  function pagerHTML(total, pages) {
    const from = (page - 1) * perPage + 1, to = Math.min(total, page * perPage);
    const nums = [];
    for (let n = 1; n <= pages; n++) {
      if (n === 1 || n === pages || Math.abs(n - page) <= 1) nums.push(n);
      else if (nums[nums.length - 1] !== "…") nums.push("…");
    }
    return `<p class="pg-info">Mostrando ${from}–${to} de ${total} relojes</p>
      ${pages > 1 ? `<div class="pg-nums">
        <button type="button" data-pg="${page - 1}" aria-label="Página anterior"${page <= 1 ? " disabled" : ""}>‹</button>
        ${nums.map((n) => n === "…" ? `<span>…</span>` : `<button type="button" data-pg="${n}"${n === page ? ' aria-current="page"' : ""}>${n}</button>`).join("")}
        <button type="button" data-pg="${page + 1}" aria-label="Página siguiente"${page >= pages ? " disabled" : ""}>›</button>
      </div>` : ""}
      <label class="pg-size">Ver <select id="pg-size">${[12, 24, 48].map((n) => `<option value="${n}"${n === perPage ? " selected" : ""}>${n}</option>`).join("")}</select> por página</label>`;
  }
  const pager = $("pager");
  pager.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pg]"); if (!b || b.disabled) return;
    page = +b.dataset.pg; render(true);
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
  });
  pager.addEventListener("change", (e) => {
    if (e.target.id !== "pg-size") return;
    perPage = +e.target.value;
    try { localStorage.setItem("milock-por-pagina", perPage); } catch (er) {}
    render();
  });

  // keepPage: true solo al cambiar de página; cualquier filtro u orden vuelve a la página 1.
  function render(keepPage) {
    if (keepPage !== true) page = 1;
    updateCount();
    const term = q.value.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => (!onlyTop || p.top) && (!onlyPre || p.presale) && (!onlyBf || p.bf) && (!onlyGift || isGift(p)) && (estado === "Todos" || p.condition === estado) && matchGender(p) && matchMovement(p) && matchMaterial(p) && (active === "Todas" || p.brand === active) &&
      (!term || [p.brand, p.model, p.ref, p.material, p.caseMaterial, p.color, p.movement].join(" ").toLowerCase().includes(term)));
    const dir = sortEl.value === "asc" ? 1 : sortEl.value === "desc" ? -1 : 0;
    // "Consultar" (sin precio) siempre al final.
    if (dir) list = list.slice().sort((a, b) => (!a.price) - (!b.price) || dir * (a.price - b.price));
    // Orden "Recomendados": grupos de prioridad de config.js (orden), luego el resto; los agotados al final.
    // Dentro de cada grupo se respeta el orden de la hoja.
    else {
      const rank = (p) => {
        if (p.soldOut) return RULES.length + 1;
        const i = RULES.findIndex((r) => r.every((c) => CHECK[c] && CHECK[c](p)));
        return i < 0 ? RULES.length : i;
      };
      list = list.map((p, i) => [p, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
    }
    if ((SELLER && sellerOnly) || (PARA_TI && !SELLER && !paraTiAll)) list = list.filter((p) => p.immediate && !p.soldOut);
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    page = Math.min(Math.max(1, page), pages);
    pager.hidden = !list.length;
    if (list.length) pager.innerHTML = pagerHTML(list.length, pages);
    list = list.slice((page - 1) * perPage, page * perPage);
    SHOWN = list;
    if (SELLER) $("sv-count").textContent = `${PRODUCTS.filter((p) => p.immediate && !p.soldOut).length} relojes para entrega inmediata`;
    grid.innerHTML = list.length ? list.map((p, i) => card(p, i)).join("")
      : `<p class="empty">No encontramos relojes con ese nombre. Prueba con otra marca o escríbenos y lo buscamos por ti.</p>`;
    centerImages(grid);
    cardPreviews(grid);
  }

  // Lee la hoja. Para un enlace de Google Sheets prueba primero la exportación CSV completa,
  // que copia cada celda tal cual; el modo "gviz" adivina el tipo de cada columna y deja
  // vacías las celdas que no encajan (por ejemplo un modelo "5" en una columna de texto).
  // Modo revisión: abrir la página con ?revisar muestra qué leyó de la hoja en la columna Video.
  let LAST_HEADER = [];
  function showCheck() {
    const rows = PRODUCTS.map((p) => `<tr><td>${esc(p.brand)} ${esc(p.model)}</td><td>${esc(p.ref || "")}</td><td>${esc(p.videoRaw || "(vacío)")}</td><td>${p.videos.length}</td></tr>`).join("");
    document.body.insertAdjacentHTML("afterbegin", `<div class="check"><b>Revisión de la hoja</b>
      <p>Columnas leídas: ${LAST_HEADER.map((h) => esc(h || "(sin nombre)")).join(" · ")}</p>
      <table><tr><th>Reloj</th><th>Ref.</th><th>Lo que dice la celda Video</th><th>Videos</th></tr>${rows}</table></div>`);
  }

  async function fetchSheet() {
    const id = (CFG.sheetCsvUrl.match(/spreadsheets\/d\/([\w-]{20,})/) || [])[1];
    // 1) La primera pestaña completa (export). 2) La pestaña del catálogo por su nombre. 3) El enlace de config.js.
    // Solo se acepta una respuesta que tenga la columna Marca, por si la primera pestaña no es la del catálogo.
    const tab = CFG.catalogoPestana || "LISTA";
    const urls = id && !/\/pub\?|output=csv/.test(CFG.sheetCsvUrl)
      ? [`https://docs.google.com/spreadsheets/d/${id}/export?format=csv`,
         `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`, CFG.sheetCsvUrl]
      : [CFG.sheetCsvUrl];
    let last;
    for (const u of urls) {
      try {
        const res = await fetch(u, { cache: "no-store" });
        if (!res.ok) throw new Error(res.status);
        const text = await res.text();
        if (/^\s*</.test(text)) throw new Error("La respuesta no es CSV");
        if (!(parseCSV(text)[0] || []).some((h) => norm(h) === "marca")) throw new Error("Esta pestaña no tiene la columna Marca");
        return text;
      } catch (err) { last = err; console.warn("No se pudo leer", u, err); }
    }
    throw last;
  }

  // --- Carrito: hasta 5 unidades por reloj, se guarda en el navegador y se envía completo por WhatsApp ---
  const MAX = 5, CART_KEY = "milock-carrito";
  // Cada combinación de reloj y color es una línea distinta del carrito.
  const keyOf = (p) => [p.brand, p.model, p.ref, p.color].map((s) => norm(s || "")).join("|");
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
  const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart.map(({ k, q }) => ({ k, q })))); } catch (e) {} };
  const cartDlg = $("cart");
  // Une lo guardado con el catálogo actual (precios al día; quita relojes que ya no están o se agotaron).
  function syncCart() {
    cart = cart.map((it) => {
      // Carritos guardados antes de separar por color (sin color en la clave): se asocian al primer color.
      const p = PRODUCTS.find((p) => keyOf(p) === it.k) || PRODUCTS.find((p) => keyOf(p).startsWith(it.k + "|"));
      return { k: p ? keyOf(p) : it.k, q: Math.min(MAX, Math.max(1, it.q | 0)), p };
    }).filter((it, i, all) => it.p && !it.p.soldOut && all.findIndex((o) => o.k === it.k) === i);
    saveCart();
    renderCart();
  }
  function addToCart(p, btn) {
    const k = keyOf(p);
    let it = cart.find((x) => x.k === k);
    let msg = "Agregado ✓";
    if (!it) cart.push(it = { k, q: 1, p });
    else if (it.q < MAX) it.q++;
    else msg = "Máximo " + MAX;
    if (msg === "Agregado ✓") gaEvent("add_to_cart", { currency: "COP", value: p.price || 0, items: [item(p)] });
    saveCart();
    renderCart();
    if (btn) {
      const old = btn.textContent;
      btn.textContent = msg; btn.disabled = true;
      setTimeout(() => { btn.textContent = old; btn.disabled = false; }, 1300);
    }
  }
  // --- Códigos de descuento: pestaña "Codigos" de la misma hoja (Código, Descuento, Activo) ---
  // El % del código se aplica sobre el total del carrito, que ya tiene los descuentos de cada reloj.
  const PROMO_KEY = "milock-codigo";
  let promo = null, CODES = null, savedCode = "";
  // Con codigosDescuento: false en config.js no se muestra nada de códigos y se olvida el que estuviera guardado.
  const CODES_ON = CFG.codigosDescuento !== false;
  try { if (CODES_ON) savedCode = (JSON.parse(localStorage.getItem(PROMO_KEY)) || {}).code || ""; else localStorage.removeItem(PROMO_KEY); } catch (e) {}
  // Se pide una sola vez (lo usan el carrito y la barra de promoción).
  function loadCodes() { return CODES || (CODES = fetchCodes().catch((e) => { CODES = null; throw e; })); }
  // Códigos de config.js (por ejemplo NAVIDAD) + los de la pestaña CODIGOS de la hoja.
  const CFG_CODES = (CFG.codigos || []).map((c) => ({ code: String(c.codigo || "").trim().toUpperCase(), pct: Math.round(+c.descuento || 0), on: true }))
    .filter((c) => c.code && c.pct > 0 && c.pct < 100);
  async function fetchCodes() {
    let sheet = [];
    try { sheet = await fetchSheetCodes(); } catch (e) { console.warn("No se pudieron leer los códigos de la hoja", e); }
    return CFG_CODES.concat(sheet.filter((c) => !CFG_CODES.some((k) => k.code === c.code)));
  }
  async function fetchSheetCodes() {
    const id = (CFG.sheetCsvUrl.match(/spreadsheets\/d\/([\w-]{20,})/) || [])[1];
    if (!id) return [];
    const tab = CFG.codigosPestana || "CODIGOS";
    const res = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`, { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    const [header, ...rows] = parseCSV(await res.text());
    const h = header.map(norm);
    const ci = h.findIndex((x) => /codigo|cupon/.test(x)), di = h.findIndex((x) => /descuento|porcentaje/.test(x)), ai = h.findIndex((x) => /activo|vigente/.test(x));
    // Si la pestaña no existe, Google devuelve la del catálogo: sin columna Código no hay códigos.
    if (ci < 0 || di < 0) return [];
    return (rows.map((r) => {
      const raw = (r[di] || "").trim();
      let d = parseFloat(raw.replace(",", ".").replace(/[^\d.]/g, "")) || 0;
      if (d > 0 && d < 1 && !/%/.test(raw)) d *= 100;
      const act = ai < 0 ? "si" : norm(r[ai] || "");
      return { code: (r[ci] || "").trim().toUpperCase(), pct: Math.round(d), on: act !== "no" && act !== "" && act !== "false" };
    }).filter((c) => c.code && c.pct > 0 && c.pct < 100 && c.on));
  }
  const promoMsg = (t, bad) => { const m = $("promo-msg"); m.textContent = t; m.classList.toggle("bad", !!bad); };
  async function applyCode(code, quiet) {
    code = (code || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!code) return;
    $("promo-apply").disabled = true;
    try {
      const found = (await loadCodes()).find((c) => c.code.replace(/\s+/g, "") === code);
      if (found) { promo = { code: found.code, pct: found.pct }; if (!quiet) promoMsg(`¡Listo! Tu código te da ${found.pct}% de descuento.`); }
      else { promo = null; if (!quiet) promoMsg("Ese código no es válido o ya no está vigente.", true); }
    } catch (e) {
      if (!quiet) promoMsg("No pudimos revisar el código ahora. Inténtalo de nuevo o escríbenos por WhatsApp.", true);
    }
    $("promo-apply").disabled = false;
    try { promo ? localStorage.setItem(PROMO_KEY, JSON.stringify({ code: promo.code })) : localStorage.removeItem(PROMO_KEY); } catch (e) {}
    renderCart();
  }
  $("promo-form").addEventListener("submit", (e) => { e.preventDefault(); applyCode($("promo-input").value); });
  $("promo-remove").addEventListener("click", () => { promo = null; try { localStorage.removeItem(PROMO_KEY); } catch (e) {} promoMsg(""); renderCart(); });
  // Barra de promoción arriba de la página con el código vigente. Al tocarla se copia el código.
  // Barra de Black Friday: lleva al catálogo con solo los relojes en oferta.
  function bfBar() {
    if (!PRODUCTS.some((p) => p.bf) || $("bf-bar")) return;
    document.body.insertAdjacentHTML("afterbegin", `<button type="button" class="bf-bar bf-go" id="bf-bar"><b>Black Week</b><span>${BF}% adicional en relojes seleccionados</span><span class="pb-copy">Ver ofertas</span></button>`);
    document.getElementById("inicio").insertAdjacentHTML("afterbegin", `<section class="bf-hero" aria-label="Black Week"><div class="wrap">
      <p class="bf-kicker">Solo por tiempo limitado</p>
      <h2 class="bf-title">Black <span>Week</span></h2>
      <p class="bf-copy">Tu próximo reloj te está esperando. Y esta semana, a precio de locos.</p>
      <p class="bf-deal"><b>${BF}% adicional</b> en relojes seleccionados</p>
      <button type="button" class="btn btn-gold bf-go">Ver ofertas Black Week</button>
    </div></section>`);
    document.querySelectorAll(".bf-go").forEach((b) => b.addEventListener("click", () => {
      if (!onlyBf) bfChip.click();
      document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
    }));
  }
  async function promoBar() {
    let c;
    try { c = (await loadCodes())[0]; } catch (e) { return; }
    if (!c) return;
    const html = `<button type="button" class="promo-bar" id="promo-bar" aria-label="Copiar el código ${esc(c.code)}">
      <span>Usa el código <b>${esc(c.code)}</b> y obtén <b>${c.pct}% de descuento</b> en tu pedido</span><span class="pb-copy" id="pb-copy">Copiar</span></button>`;
    const hw = document.querySelector(".hw-banner");
    hw ? hw.insertAdjacentHTML("afterend", html) : document.body.insertAdjacentHTML("afterbegin", html);
    $("promo-bar").addEventListener("click", () => {
      try { navigator.clipboard.writeText(c.code); } catch (e) {}
      $("promo-input").value = c.code;
      $("pb-copy").textContent = "¡Copiado!";
      setTimeout(() => { $("pb-copy").textContent = "Copiar"; }, 1800);
    });
  }
  function totals() {
    const sub = cart.reduce((n, it) => n + it.p.price * it.q, 0);
    const off = promo ? Math.round(sub * promo.pct / 100) : 0;
    return { sub, off, total: sub - off };
  }

  function cartMsg() {
    const lines = cart.map((it) => {
      const p = it.p, ref = [p.ref && "Ref. " + p.ref, p.color && "color " + p.color.toLowerCase()].filter(Boolean).join(", ");
      const val = p.price ? ` = ${fmt(p.price * it.q)}${p.discount ? ` (con ${p.discount}% de descuento${p.bf ? " Black Week" : ""})` : ""}` : " = precio por consultar";
      return `• ${it.q} x ${p.brand} ${p.model}${p.condition === "usado" ? " usado" : ""}${ref ? ` (${ref})` : ""}${val}${p.presale ? " [reserva de preventa]" : ""}`;
    });
    const units = cart.reduce((n, it) => n + it.q, 0), t = totals();
    const promoLines = promo && t.off ? `Subtotal: ${fmt(t.sub)}\nCódigo de descuento ${promo.code} (${promo.pct}%): -${fmt(t.off)}\n` : "";
    return `${HOLA} quiero hacer este pedido:\n\n${lines.join("\n")}\n\n${promoLines}Total: ${fmt(t.total)} (${units} ${units === 1 ? "reloj" : "relojes"})` +
      (cart.some((it) => !it.p.price) ? "\nAlgunos precios están por consultar." : "") + "\n\n¿Me ayudan con el pedido?";
  }
  function renderCart() {
    if (cart.some((it) => !it.p)) cart = cart.filter((it) => it.p);
    const units = cart.reduce((n, it) => n + it.q, 0);
    const n = $("cart-n");
    n.textContent = units; n.hidden = !units;
    $("cart-open").setAttribute("aria-label", units ? `Ver carrito (${units})` : "Ver carrito");
    const list = $("cart-list");
    $("cart-foot").hidden = !cart.length;
    if (!cart.length) { list.innerHTML = `<li class="cart-empty">Tu carrito está vacío. Agrega los relojes que te gusten y nos envías el pedido completo por WhatsApp.</li>`; return; }
    list.innerHTML = cart.map((it, j) => {
      const p = it.p;
      const pic = p.photo ? `<img data-trim src="${esc(p.photo)}" alt="">` : watchSVG(p);
      return `<li class="cart-item">
        <div class="ci-img">${pic}</div>
        <div class="ci-info">
          <div class="brandname">${esc(p.brand)}</div>
          <div class="ci-name">${esc(p.model)}${p.ref ? ` <span>Ref. ${esc(p.ref)}</span>` : ""}</div>
          ${p.color || p.condition === "usado" || p.presale ? `<div class="ci-color">${[p.color && "Color: " + esc(p.color), p.condition === "usado" && "Usado", p.presale && "Preventa"].filter(Boolean).join(" · ")}</div>` : ""}
          <div class="ci-row">
            <div class="qty" role="group" aria-label="Cantidad">
              <button type="button" data-q="${j}" data-d="-1" aria-label="Quitar uno"${it.q <= 1 ? " disabled" : ""}>−</button>
              <span>${it.q}</span>
              <button type="button" data-q="${j}" data-d="1" aria-label="Agregar uno"${it.q >= MAX ? " disabled" : ""}>+</button>
            </div>
            <b>${p.price ? fmt(p.price * it.q) : "Consultar"}</b>
          </div>
          ${it.q >= MAX ? `<div class="ci-max">Máximo ${MAX} unidades por reloj</div>` : ""}
        </div>
        <button class="ci-del" type="button" data-del="${j}" aria-label="Quitar ${esc(p.brand + " " + p.model)}">×</button>
      </li>`;
    }).join("");
    centerImages(list);
    $("cart-units").textContent = `${units} ${units === 1 ? "reloj" : "relojes"}`;
    const t = totals();
    $("cart-total").textContent = fmt(t.total);
    $("promo-form").hidden = !!promo || !CODES_ON;
    $("promo-on").hidden = !promo;
    if (promo) $("promo-label").textContent = `Código ${promo.code} · -${promo.pct}%`;
    $("cart-sub").hidden = $("cart-off").hidden = !(promo && t.off);
    $("cart-subtotal").textContent = fmt(t.sub);
    $("cart-off-label").textContent = promo ? `Descuento (${promo.pct}%)` : "";
    $("cart-off-value").textContent = "-" + fmt(t.off);
    $("cart-send").href = wa(cartMsg());
  }
  $("cart-list").addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]"), d = e.target.closest("[data-del]");
    if (q) { const it = cart[+q.dataset.q]; it.q = Math.min(MAX, Math.max(1, it.q + +q.dataset.d)); }
    else if (d) cart.splice(+d.dataset.del, 1);
    else return;
    saveCart(); renderCart();
  });
  $("cart-open").addEventListener("click", () => {
    renderCart(); cartDlg.showModal();
    // Revisa que el código siga vigente (la hoja pudo cambiar).
    if (promo) { CODES = null; applyCode(promo.code, true); }
  });
  $("cart-close").addEventListener("click", () => cartDlg.close());
  cartDlg.addEventListener("click", (e) => { if (e.target === cartDlg) cartDlg.close(); });
  $("cart-clear").addEventListener("click", () => { cart = []; saveCart(); renderCart(); });
  $("vm-add").addEventListener("click", (e) => { if (current) addToCart(current, e.currentTarget); });

  // --- Banner de destacados: relojes con "Sí" en la columna Destacado ---
  let FEAT = [], featI = 0, featTimer = null;
  const track = $("feat-track");
  function renderFeatured() {
    // Primero los de entrega inmediata (sin decirlo al cliente), luego el resto en el orden de la hoja.
    FEAT = PRODUCTS.filter((p) => p.featured && (!PARA_TI || (p.immediate && !p.soldOut))).map((p, i) => [p, i])
      .sort((a, b) => (b[0].immediate && !b[0].soldOut) - (a[0].immediate && !a[0].soldOut) || a[1] - b[1]).map((x) => x[0]);
    $("destacados").hidden = !FEAT.length;
    if (!FEAT.length) return;
    track.innerHTML = FEAT.map((p, i) => `<article class="feat-slide">
      <div class="feat-img" data-fd="${i}">${offBadge(p)}${p.photo ? `<img data-trim src="${esc(p.photo)}" alt="${esc(p.brand + " " + p.model)}">` : watchSVG(p)}</div>
      <div class="feat-txt">
        <div class="eyebrow">Recomendado de la semana${p.tag && !isLast(p.tag) ? " · " + esc(p.tag) : ""}</div>${p.tag && isLast(p.tag) && !p.soldOut ? `<span class="tag last feat-last">${esc(p.tag)}</span>` : ""}
        <div class="feat-brand">${esc(p.brand)}${p.movement ? ` · ${esc(p.movement)}` : ""}</div>
        <h2>${esc(p.model)}</h2>
        <div class="price">${p.soldOut ? "Agotado" : priceHTML(p)}</div>
        <div class="feat-actions">
          <button class="btn btn-gold" type="button" data-fd="${i}">Ver detalles</button>
          ${p.soldOut ? "" : `<button class="btn btn-ghost" type="button" data-fa="${i}">Agregar al carrito</button>`}
        </div>
      </div>
    </article>`).join("");
    centerImages(track);
    const many = FEAT.length > 1;
    $("feat-prev").hidden = $("feat-next").hidden = !many;
    $("feat-dots").innerHTML = many ? FEAT.map((p, i) => `<button type="button" data-fi="${i}" aria-label="Ver ${esc(p.brand + " " + p.model)}"></button>`).join("") : "";
    featGo(0);
    autoFeat();
  }
  function featGo(i, smooth) {
    featI = (i + FEAT.length) % FEAT.length;
    track.scrollTo({ left: featI * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
    $("feat-dots").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", j === featI));
  }
  function autoFeat() {
    clearInterval(featTimer);
    if (FEAT.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) featTimer = setInterval(() => featGo(featI + 1, true), 6000);
  }
  $("feat-prev").addEventListener("click", () => { featGo(featI - 1, true); autoFeat(); });
  $("feat-next").addEventListener("click", () => { featGo(featI + 1, true); autoFeat(); });
  $("destacados").addEventListener("click", (e) => {
    const d = e.target.closest("[data-fd]"), a = e.target.closest("[data-fa]"), dot = e.target.closest("[data-fi]");
    if (d) openDetail(FEAT[+d.dataset.fd]);
    else if (a) addToCart(FEAT[+a.dataset.fa], a);
    else if (dot) { featGo(+dot.dataset.fi, true); autoFeat(); }
  });
  // Al deslizar con el dedo, actualiza el punto activo y reinicia el avance automático.
  let featScroll;
  track.addEventListener("scroll", () => {
    clearTimeout(featScroll);
    featScroll = setTimeout(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== featI) { featI = i; $("feat-dots").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", j === featI)); autoFeat(); }
    }, 120);
  });
  ["mouseenter", "focusin"].forEach((ev) => $("destacados").addEventListener(ev, () => clearInterval(featTimer)));
  ["mouseleave", "focusout"].forEach((ev) => $("destacados").addEventListener(ev, autoFeat));
  addEventListener("resize", () => FEAT.length && featGo(featI));

  // --- Vista de vendedores: solo con ?vendedores en la dirección y la clave. No hay ningún enlace público a ella. ---
  let SELLER = false, sellerOnly = true;
  async function sha(t) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("milock:" + t));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  async function sellerGate() {
    if (!/[?&]vendedores\b/.test(location.search) || !CFG.claveVendedores) return;
    let ok = false;
    try { ok = sessionStorage.getItem("milock-vend") === CFG.claveVendedores; } catch (e) {}
    if (!ok) {
      document.body.insertAdjacentHTML("beforeend", `<div class="sv-gate" id="sv-gate"><form id="sv-form"><b>Vista de vendedores</b>
        <input type="password" id="sv-pass" placeholder="Clave" autocomplete="current-password" aria-label="Clave"><button class="btn btn-gold">Entrar</button>
        <p id="sv-err" role="status"></p></form></div>`);
      ok = await new Promise((done) => {
        $("sv-form").addEventListener("submit", async (e) => {
          e.preventDefault();
          if (await sha($("sv-pass").value.trim()) === CFG.claveVendedores) done(true);
          else $("sv-err").textContent = "Clave incorrecta.";
        });
      });
      $("sv-gate").remove();
      try { sessionStorage.setItem("milock-vend", CFG.claveVendedores); } catch (e) {}
    }
    SELLER = true;
    document.documentElement.classList.add("vendedores");
    document.querySelector("#catalogo .wrap").insertAdjacentHTML("afterbegin", `<div class="sv-bar">
      <div><b>Vista de vendedores</b><span id="sv-count"></span></div>
      <label><input type="checkbox" id="sv-only" checked> Solo entrega inmediata</label></div>`);
    $("sv-only").addEventListener("change", (e) => { sellerOnly = e.target.checked; render(); });
    document.getElementById("catalogo").scrollIntoView();
  }

  async function load() {
    await sellerGate();
    if (PARA_TI && !SELLER) {
      document.querySelector("#catalogo .wrap").insertAdjacentHTML("afterbegin", `<div class="para-ti">
        <div><b>Una selección especial para ti</b><span>Elegimos estos relojes pensando en ti. Escríbenos y te asesoramos.</span></div>
        <button type="button" id="pt-toggle">Ver todo el catálogo</button></div>`);
      $("pt-toggle").addEventListener("click", (e) => {
        paraTiAll = !paraTiAll;
        e.currentTarget.textContent = paraTiAll ? "Ver mi selección especial" : "Ver todo el catálogo";
        render();
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
      });
    }
    try {
      if (!CFG.sheetCsvUrl) throw new Error("Falta sheetCsvUrl en config.js");
      PRODUCTS = fromSheet(await fetchSheet());
    } catch (err) {
      console.error("No se pudo leer la Google Sheet:", err);
      grid.innerHTML = `<p class="empty">No pudimos cargar el catálogo en este momento. <a href="${wa("Hola MILOCK, quiero ver los relojes disponibles.")}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a> y te mostramos los relojes disponibles.</p>`;
      return;
    }
    syncCart();
    if (CODES_ON) {
      if (savedCode) applyCode(savedCode, true);
      promoBar();
    }
    renderFeatured();
    topChip.hidden = !PRODUCTS.some((p) => p.top);
    preChip.hidden = !PRODUCTS.some((p) => p.presale);
    bfChip.hidden = !PRODUCTS.some((p) => p.bf);
    giftChip.hidden = !PRODUCTS.some(isGift);
    giftSection();
    bfBar();
    estadoEl.hidden = !(PRODUCTS.some((p) => p.condition === "usado") && PRODUCTS.some((p) => p.condition === "nuevo"));
    if (/[?&]revisar\b/.test(location.search)) showCheck();
    renderChips();
    renderMovement();
    renderMaterial();
    render();
    if (PARA_TI && !SELLER) document.getElementById("catalogo").scrollIntoView();
    openShared();
  }
  // Carrusel "En la muñeca": fotos de modelos (config.js -> modelos). Se desliza con el dedo o con las flechas,
  // avanza solo cada 5 s mientras nadie lo toca, y al tocar una foto se abre en grande.
  function giftSection() {
    const sec = $("regalo"), track = $("gift-track");
    if (SELLER || PARA_TI) return;
    // Primero los destacados, luego el orden de la hoja.
    const list = PRODUCTS.filter(isGift).map((p, i) => [p, i]).sort((a, b) => b[0].featured - a[0].featured || a[1] - b[1]).map((x) => x[0]);
    sec.hidden = !list.length;
    if (!list.length) return;
    const shown = list.slice(0, 12);
    track.innerHTML = shown.map((p, i) => `<button type="button" class="gift-item" data-g="${i}">
      <span class="gift-img">${offBadge(p)}${p.photo ? `<img data-trim src="${esc(p.photo)}" alt="${esc(p.brand + " " + p.model)}" loading="lazy">` : watchSVG(p)}</span>
      <span class="gift-brand">${esc(p.brand)}</span><span class="gift-model">${esc(p.model)}</span>
      <span class="gift-price">${priceHTML(p)}</span></button>`).join("");
    centerImages(track);
    track.onclick = (e) => { const b = e.target.closest("[data-g]"); if (b) openDetail(shown[+b.dataset.g]); };
    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 16 : 260);
    const go = (dir) => {
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      track.scrollTo({ left: dir > 0 && end ? 0 : track.scrollLeft + dir * step(), behavior: "smooth" });
    };
    $("gift-prev").onclick = () => go(-1);
    $("gift-next").onclick = () => go(1);
    const many = track.scrollWidth > track.clientWidth + 4;
    $("gift-prev").hidden = $("gift-next").hidden = !many;
    $("gift-all").onclick = () => {
      gaEvent("ver_regalos", { cantidad: list.length });
      if (!onlyGift) giftChip.click();
      $("catalogo").scrollIntoView({ behavior: "smooth" });
    };
  }
  (function lookbook() {
    // Orden aleatorio en cada visita.
    const pics = (CFG.modelos || []).filter(Boolean);
    for (let i = pics.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pics[i], pics[j]] = [pics[j], pics[i]]; }
    if (!pics.length) return;
    const sec = $("estilo"), track = $("look-track"), box = $("look-box"), big = $("look-img");
    track.innerHTML = pics.map((src, i) => `<button type="button" class="look-item" data-l="${i}" aria-label="Ver foto ${i + 1}"><img src="${esc(src)}" alt="Modelo con reloj MILOCK" loading="lazy"></button>`).join("");
    sec.hidden = false;
    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 16 : 300);
    const go = (dir) => {
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (dir > 0 && end) track.scrollTo({ left: 0, behavior: "smooth" });
      else track.scrollBy({ left: dir * step(), behavior: "smooth" });
    };
    $("look-prev").addEventListener("click", () => go(-1));
    $("look-next").addEventListener("click", () => go(1));
    let idle = true;
    ["pointerdown", "mouseenter", "focusin"].forEach((ev) => track.addEventListener(ev, () => { idle = false; }));
    track.addEventListener("mouseleave", () => { idle = true; });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { if (idle && !box.open && !document.hidden) go(1); }, 5000);
    let cur = 0;
    const show = (i) => { cur = (i + pics.length) % pics.length; big.src = pics[cur]; };
    track.addEventListener("click", (e) => { const b = e.target.closest("[data-l]"); if (!b) return; show(+b.dataset.l); box.showModal(); gaEvent("ver_foto_modelo", { foto: cur + 1 }); });
    $("look-x").addEventListener("click", () => box.close());
    $("look-bp").addEventListener("click", () => show(cur - 1));
    $("look-bn").addEventListener("click", () => show(cur + 1));
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  })();

  // Clics en "Pedir por WhatsApp": del carrito, de un reloj o el botón general.
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a) return;
    if (a.id === "cart-send") {
      const t = totals();
      return gaEvent("pedido_whatsapp_carrito", { currency: "COP", value: t.total, codigo: promo ? promo.code || "" : "", items: cart.map((it) => Object.assign(item(it.p), { quantity: it.q })) });
    }
    const card = a.closest(".card"), cardImg = card && card.querySelector("[data-i]");
    const p = a.id === "vm-wa" ? current : a.id === "cine-wa" ? cineP : cardImg ? SHOWN[+cardImg.dataset.i] : null;
    if (p) gaEvent(p.presale ? "reserva_preventa" : "pedido_whatsapp_reloj", { currency: "COP", value: p.price || 0, agotado: !!p.soldOut, items: [item(p)] });
    else gaEvent("contacto_whatsapp", { boton: a.id || "otro" });
  });
  load();
})();
