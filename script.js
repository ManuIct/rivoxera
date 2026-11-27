document.documentElement.classList.add("js");

/* ==========================================================
   AUTO DEL CATALOGO. Le foto stanno nella cartella "images".
   Metti auto1.jpg ... auto8.jpg (o .png / .webp): se esistono
   sostituiscono automaticamente i disegni auto1.svg ... auto8.svg
   ========================================================== */
const CARS = [
  {
    nome: "Audi RS6 Avant",
    cat: "Sportiva",
    prezzo: 129900,
    anno: 2024,
    km: 0,
    carb: "Benzina",
    cv: 600,
    img: "auto1",
    nuova: true,
  },
  {
    nome: "BMW X5 xDrive",
    cat: "SUV",
    prezzo: 82500,
    anno: 2023,
    km: 12000,
    carb: "Diesel",
    cv: 286,
    img: "auto2",
  },
  {
    nome: "Tesla Model 3",
    cat: "Elettrica",
    prezzo: 42900,
    anno: 2024,
    km: 3000,
    carb: "Elettrica",
    cv: 283,
    img: "auto3",
    nuova: true,
  },
  {
    nome: "Mercedes Classe E Coupé",
    cat: "Berlina",
    prezzo: 58900,
    anno: 2022,
    km: 28000,
    carb: "Ibrida",
    cv: 245,
    img: "auto4",
  },
  {
    nome: "Porsche 911 Cabrio",
    cat: "Sportiva",
    prezzo: 149000,
    anno: 2023,
    km: 5000,
    carb: "Benzina",
    cv: 385,
    img: "auto5",
    nuova: true,
  },
  {
    nome: "Volkswagen ID.4",
    cat: "Elettrica",
    prezzo: 47500,
    anno: 2024,
    km: 1000,
    carb: "Elettrica",
    cv: 204,
    img: "auto7",
  },
  {
    nome: "Alfa Romeo Giulia",
    cat: "Berlina",
    prezzo: 54900,
    anno: 2023,
    km: 9000,
    carb: "Benzina",
    cv: 280,
    img: "auto8",
  },
];
const IMG_DIR = "images/";
const EXT = ["jpg", "png", "webp", "jpeg", "svg"]; // prova in quest'ordine
const eur = (n) => "€ " + n.toLocaleString("it-IT");
const $ = (id) => document.getElementById(id);

function makeImg(base, alt) {
  const img = new Image();
  img.alt = alt;
  let i = 0;
  img.onerror = () => {
    if (++i < EXT.length) img.src = `${IMG_DIR}${base}.${EXT[i]}`;
  };
  img.src = `${IMG_DIR}${base}.${EXT[0]}`;
  if (!alt) img.loading = "eager";
  return img;
}

/* ---------- reveal allo scroll (robusto) ---------- */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.style.transitionDelay = (e.target.dataset.d || 0) + "s";
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.08 },
);
function watch(root = document) {
  root.querySelectorAll(".rv:not(.in)").forEach((el, i) => {
    if (!el.dataset.d) el.dataset.d = ((i % 4) * 0.1).toFixed(2);
    io.observe(el);
  });
}

/* ---------- tilt 3D con riflesso ---------- */
function tilt(el, max = 12) {
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect(),
      px = (e.clientX - r.left) / r.width,
      py = (e.clientY - r.top) / r.height;
    gsap.to(el, {
      rotateY: (px - 0.5) * max * 2,
      rotateX: -(py - 0.5) * max * 2,
      transformPerspective: 900,
      duration: 0.3,
      overwrite: "auto",
    });
    const g = el.querySelector(".glare");
    if (g)
      g.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%,#ffffff30,transparent 55%)`;
  });
  el.addEventListener("mouseleave", () =>
    gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" }),
  );
}

/* ---------- catalogo ---------- */
const grid = $("grid"),
  filters = $("filters");
const favoriteKey = "rivoxera-favorites";
let favorites = new Set();
try {
  favorites = new Set(JSON.parse(localStorage.getItem(favoriteKey) || "[]"));
} catch (_) {}
let favoritesOnly = false,
  currentCat = "Tutte",
  searchTerm = "",
  compared = [];
["Tutte", ...new Set(CARS.map((c) => c.cat))].forEach((c, i) => {
  const b = document.createElement("button");
  b.textContent = c;
  if (!i) b.classList.add("on");
  b.onclick = () => {
    filters.querySelectorAll("button").forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    currentCat = c;
    render();
  };
  filters.appendChild(b);
});
function render() {
  grid.innerHTML = "";
  let visible = CARS.filter(
    (c) =>
      (currentCat === "Tutte" || c.cat === currentCat) &&
      (!favoritesOnly || favorites.has(c.nome)) &&
      (!searchTerm ||
        `${c.nome} ${c.cat} ${c.carb} ${c.anno}`
          .toLocaleLowerCase("it")
          .includes(searchTerm)),
  );
  const order = $("sortCars").value;
  if (order === "price-asc") visible.sort((a, b) => a.prezzo - b.prezzo);
  if (order === "price-desc") visible.sort((a, b) => b.prezzo - a.prezzo);
  if (order === "year-desc")
    visible.sort((a, b) => b.anno - a.anno || a.prezzo - b.prezzo);
  $("emptyState").hidden = visible.length > 0;
  visible.forEach((c) => {
    const w = document.createElement("div");
    w.className = "rv";
    const el = document.createElement("div");
    el.className = "card";
    el.innerHTML = `${c.nuova ? '<span class="badge">NOVITÀ</span>' : ""}<div class="im"></div><h3>${c.nome}</h3>
      <p class="meta">${c.anno} · ${c.km.toLocaleString("it-IT")} km · ${c.carb} · ${c.cv} CV</p><p class="price">${eur(c.prezzo)}</p><div class="glare"></div>`;
    el.querySelector(".im").appendChild(makeImg(c.img, c.nome));
    el.onclick = () => openModal(c);
    tilt(el);
    w.appendChild(el);
    grid.appendChild(w);
    const actions = document.createElement("div");
    actions.className = "card-actions";
    const heart = document.createElement("button");
    heart.type = "button";
    heart.className = `favorite-toggle ${favorites.has(c.nome) ? "on" : ""}`;
    heart.textContent = favorites.has(c.nome) ? "♥" : "♡";
    heart.setAttribute(
      "aria-label",
      favorites.has(c.nome) ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti",
    );
    heart.setAttribute("aria-pressed", String(favorites.has(c.nome)));
    heart.onclick = (e) => {
      e.stopPropagation();
      favorites.has(c.nome) ? favorites.delete(c.nome) : favorites.add(c.nome);
      try {
        localStorage.setItem(favoriteKey, JSON.stringify([...favorites]));
      } catch (_) {}
      render();
    };
    const compare = document.createElement("button");
    compare.type = "button";
    compare.className = `compare-toggle ${compared.includes(c.nome) ? "on" : ""}`;
    compare.textContent = compared.includes(c.nome)
      ? "✓ Selezionata"
      : "+ Confronta";
    compare.setAttribute("aria-pressed", String(compared.includes(c.nome)));
    compare.onclick = (e) => {
      e.stopPropagation();
      if (compared.includes(c.nome))
        compared = compared.filter((name) => name !== c.nome);
      else if (compared.length < 3) compared.push(c.nome);
      else toast("Puoi confrontare al massimo 3 auto.");
      updateCompareTray();
      render();
    };
    actions.append(heart, compare);
    el.prepend(actions);
  });
  watch(grid);
  cursorBind();
  updateFavoriteCount();
}

function updateFavoriteCount() {
  $("favCount").textContent = favorites.size;
  $("favOnly").classList.toggle("on", favoritesOnly);
  $("favOnly").setAttribute("aria-pressed", String(favoritesOnly));
}
function updateCompareTray() {
  $("compareTray").hidden = compared.length === 0;
  $("compareCount").textContent = compared.length;
  $("compareNames").textContent = compared.map((name) => name).join(" · ");
  $("openCompare").disabled = compared.length < 2;
}
function toast(message) {
  const node = $("toast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove("show"), 2600);
}
function showComparison() {
  const cars = compared
    .map((name) => CARS.find((c) => c.nome === name))
    .filter(Boolean);
  const rows = [
    ["Prezzo", (c) => eur(c.prezzo)],
    ["Anno", (c) => c.anno],
    ["Chilometri", (c) => `${c.km.toLocaleString("it-IT")} km`],
    ["Alimentazione", (c) => c.carb],
    ["Potenza", (c) => `${c.cv} CV`],
    ["Categoria", (c) => c.cat],
  ];
  $("compareTable").innerHTML =
    `<table><thead><tr><th>Dettaglio</th>${cars.map((c) => `<th>${c.nome}</th>`).join("")}</tr></thead><tbody>${rows.map(([label, value]) => `<tr><th>${label}</th>${cars.map((c) => `<td>${value(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  $("compareModal").classList.add("open");
  $("compareModal").setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}
$("carSearch").addEventListener("input", (e) => {
  searchTerm = e.target.value.trim().toLocaleLowerCase("it");
  render();
});
$("sortCars").addEventListener("change", render);
$("favOnly").onclick = () => {
  favoritesOnly = !favoritesOnly;
  updateFavoriteCount();
  render();
};
$("clearCompare").onclick = () => {
  compared = [];
  updateCompareTray();
  render();
};
$("openCompare").onclick = showComparison;
const compareModal = $("compareModal");
function closeComparison() {
  compareModal.classList.remove("open");
  compareModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}
$("closeCompare").onclick = closeComparison;
compareModal.onclick = (e) => {
  if (e.target === compareModal) closeComparison();
};

const menuToggle = $("menuToggle"),
  mainMenu = document.querySelector(".nav nav");
menuToggle.onclick = () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Chiudi menu" : "Apri menu");
  mainMenu.classList.toggle("open", open);
};
mainMenu.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    mainMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Apri menu");
  }),
);
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)
  ) {
    e.preventDefault();
    $("carSearch").focus();
  }
  if (e.key === "Escape") {
    closeComparison();
    mainMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    if (modal.style.display === "flex") closeModal();
  }
});

/* ---------- modale ---------- */
const modal = $("modal");
function renderCarGallery(c) {
  const views = [
    { name: "Esterno", file: c.img + ".jpg", title: c.nome, badge: "VETTURA SELEZIONATA", alt: c.nome, detail: "Questa e la vettura selezionata nel catalogo.", pin: ["77%", "68%"], illustrative: false },
    { name: "Abitacolo", file: "interior-cockpit.jpg", title: "Posto di guida", badge: "VISTA ABITACOLO", alt: "Vista illustrativa del posto di guida", detail: "Volante, strumenti e posizione di guida: gli elementi che accompagnano ogni viaggio.", pin: ["27%", "56%"], illustrative: true },
    { name: "Plancia", file: "interior-dashboard.jpg", title: "Plancia e comandi", badge: "DETTAGLIO INTERNI", alt: "Vista illustrativa della plancia e dei comandi", detail: "Schermo centrale, comandi e finiture organizzano l'esperienza a bordo.", pin: ["70%", "46%"], illustrative: true },
    { name: "Sedili", file: "interior-seats.jpg", title: "Sedili e comfort", badge: "DETTAGLIO INTERNI", alt: "Vista illustrativa dei sedili e dell'abitacolo", detail: "Rivestimenti, sostegno e spazio contribuiscono al comfort di chi viaggia.", pin: ["48%", "51%"], illustrative: true }
  ];
  const root = $("mImg");
  root.innerHTML = '<div class="car-gallery"><div class="gallery-stage" id="galleryStage"><img id="galleryImage" alt=""><span class="gallery-badge" id="galleryBadge"></span><button type="button" class="gallery-zoom" id="galleryZoom" aria-pressed="false">Ingrandisci</button><button type="button" class="gallery-hotspot" id="galleryHotspot" aria-label="Scopri questo dettaglio" aria-expanded="false">i</button><aside class="gallery-detail" id="galleryDetail" hidden></aside></div><div class="gallery-caption"><b id="galleryTitle"></b><span id="galleryCounter"></span></div><div class="gallery-tabs" id="galleryTabs" role="tablist" aria-label="Viste della vettura"></div><p class="gallery-note" id="galleryNote" hidden>Foto illustrative degli interni: allestimenti e dettagli possono variare rispetto alla vettura selezionata.</p><div class="gallery-arrows"><button type="button" id="galleryPrev" aria-label="Vista precedente">&lsaquo;</button><span>Sfoglia le viste</span><button type="button" id="galleryNext" aria-label="Vista successiva">&rsaquo;</button></div></div>';
  const tabs = $("galleryTabs"), stage = $("galleryStage"), photo = $("galleryImage");
  let active = 0;
  views.forEach((view, i) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.textContent = view.name;
    tab.onclick = () => showView(i);
    tabs.appendChild(tab);
  });
  function showView(index) {
    active = (index + views.length) % views.length;
    const view = views[active];
    photo.src = IMG_DIR + view.file;
    photo.alt = view.alt;
    $("galleryBadge").textContent = view.badge;
    $("galleryTitle").textContent = view.title;
    $("galleryCounter").textContent = String(active + 1).padStart(2, "0") + " / " + String(views.length).padStart(2, "0");
    $("galleryNote").hidden = !view.illustrative;
    $("galleryHotspot").style.left = view.pin[0];
    $("galleryHotspot").style.top = view.pin[1];
    $("galleryDetail").textContent = view.detail;
    $("galleryDetail").hidden = true;
    $("galleryHotspot").setAttribute("aria-expanded", "false");
    [...tabs.children].forEach((tab, i) => tab.setAttribute("aria-selected", String(i === active)));
    stage.classList.remove("zoomed");
    $("galleryZoom").setAttribute("aria-pressed", "false");
    $("galleryZoom").textContent = "Ingrandisci";
  }
  $("galleryPrev").onclick = () => showView(active - 1);
  $("galleryNext").onclick = () => showView(active + 1);
  $("galleryHotspot").onclick = () => {
    const detail = $("galleryDetail"), open = detail.hidden;
    detail.hidden = !open;
    $("galleryHotspot").setAttribute("aria-expanded", String(open));
  };
  $("galleryZoom").onclick = () => {
    const zoom = stage.classList.toggle("zoomed");
    $("galleryZoom").setAttribute("aria-pressed", String(zoom));
    $("galleryZoom").textContent = zoom ? "Riduci" : "Ingrandisci";
  };
  let touchX = null;
  stage.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (touchX === null) return;
    const delta = e.changedTouches[0].clientX - touchX;
    if (Math.abs(delta) > 45) showView(active + (delta < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });
  showView(0);
}
function openModal(c) {
  $("mName").textContent = c.nome;
  $("mPrice").textContent = eur(c.prezzo);
  $("mSpecs").innerHTML = [
    ["Anno", c.anno],
    ["Chilometri", c.km.toLocaleString("it-IT") + " km"],
    ["Alimentazione", c.carb],
    ["Potenza", c.cv + " CV"],
    ["Categoria", c.cat],
  ]
    .map(([k, v]) => `<li><b>${k}:</b> ${v}</li>`)
    .join("");
  renderCarGallery(c);
  $("selAuto").value = c.nome;
  $("calcAuto").value = c.nome;
  $("prezzo").value = Math.min(c.prezzo, +$("prezzo").max);
  calc();
  modal.style.display = "flex";
  document.body.classList.add("modal-open");
  gsap.fromTo(
    ".box",
    { scale: 0.8, opacity: 0, rotateX: 20, y: 40 },
    {
      scale: 1,
      opacity: 1,
      rotateX: 0,
      y: 0,
      duration: 0.6,
      ease: "back.out(1.4)",
      transformPerspective: 900,
    },
  );
}
const closeModal = () =>
  gsap.to(".box", {
    scale: 0.85,
    opacity: 0,
    duration: 0.25,
    onComplete: () => {
      modal.style.display = "none";
      document.body.classList.remove("modal-open");
    },
  });
$("close").onclick = closeModal;
$("mBtn").onclick = closeModal;
modal.onclick = (e) => {
  if (e.target === modal) closeModal();
};

/* ---------- form, select ---------- */
$("selAuto").innerHTML =
  "<option value=''>Auto di interesse</option>" +
  CARS.map((c) => `<option>${c.nome}</option>`).join("");
$("calcAuto").innerHTML += CARS.map(
  (c) => `<option value="${c.nome}">${c.nome}</option>`,
).join("");
$("calcAuto").addEventListener("change", () => {
  const car = CARS.find((c) => c.nome === $("calcAuto").value);
  if (car) {
    $("prezzo").value = Math.min(car.prezzo, +$("prezzo").max);
    calc();
  }
});
$("form").onsubmit = (e) => {
  e.preventDefault();
  $("ok").style.display = "block";
  gsap.from("#ok", { y: 15, opacity: 0 });
  e.target.reset();
};

/* ---------- calcolatore ---------- */
function calc() {
  const p = +$("prezzo").value,
    a = Math.min(+$("anticipo").value, p),
    m = +$("mesi").value,
    r = 0.059 / 12;
  const rata = ((p - a) * r) / (1 - Math.pow(1 + r, -m));
  $("oPrezzo").textContent = eur(p);
  $("oAnt").textContent = eur(a);
  $("oMesi").textContent = m + " mesi";
  const o = { v: +($("rata").dataset.v || 0) };
  gsap.to(o, {
    v: rata,
    duration: 0.5,
    onUpdate: () => ($("rata").textContent = eur(Math.round(o.v))),
  });
  $("rata").dataset.v = rata;
}
["prezzo", "anticipo", "mesi"].forEach((i) =>
  $(i).addEventListener("input", calc),
);
calc();

/* ---------- recensioni ---------- */
const rv = [...document.querySelectorAll("#reviews blockquote")],
  rd = $("rdots");
let ri = 0;
rv.forEach((_, i) => {
  const d = document.createElement("i");
  d.onclick = () => show(i);
  rd.appendChild(d);
});
function show(i) {
  ri = i;
  rv.forEach((q, k) => q.classList.toggle("on", k === i));
  [...rd.children].forEach((d, k) => d.classList.toggle("on", k === i));
}
show(0);
let reviewTimer;
function startReviews() {
  clearInterval(reviewTimer);
  reviewTimer = setInterval(() => show((ri + 1) % rv.length), 5000);
}
function stopReviews() {
  clearInterval(reviewTimer);
}
$("reviews").addEventListener("mouseenter", stopReviews);
$("reviews").addEventListener("mouseleave", startReviews);
$("reviews").addEventListener("focusin", stopReviews);
$("reviews").addEventListener("focusout", startReviews);
startReviews();

/* ---------- cursore ---------- */
const cur = $("cursor");
window.addEventListener("mousemove", (e) =>
  gsap.to(cur, { x: e.clientX, y: e.clientY, duration: 0.15 }),
);
function cursorBind() {
  document
    .querySelectorAll("a,button,.card,input,select,summary")
    .forEach((el) => {
      el.onmouseenter = () => cur.classList.add("big");
      el.onmouseleave = () => cur.classList.remove("big");
    });
}

/* ---------- GSAP ---------- */
gsap.registerPlugin(ScrollTrigger);
render();
watch();
cursorBind();
document.querySelectorAll(".tilt").forEach((el) => tilt(el, 8));

const intro = gsap.timeline();
intro
  .to(".loader .bar", { scaleX: 1, duration: 0.9 })
  .to(".loader", { yPercent: -100, duration: 0.8, ease: "power4.inOut" })
  .from(
    ".line span",
    { yPercent: 110, duration: 1, stagger: 0.15, ease: "power4.out" },
    "-=.3",
  )
  .from(
    ".tag,.sub,.cta",
    { y: 30, opacity: 0, stagger: 0.12, duration: 0.7 },
    "-=.6",
  )
  .from(".nav", { y: -80, opacity: 0, duration: 0.6 }, "-=1");

ScrollTrigger.create({
  start: 80,
  onUpdate: (s) => $("nav").classList.toggle("solid", s.scroll() > 80),
});
window.addEventListener(
  "scroll",
  () =>
    ($("progress").style.width =
      (scrollY / (document.body.scrollHeight - innerHeight)) * 100 + "%"),
);
gsap.to("#bigtext", {
  x: () => -(document.getElementById("bigtext").offsetWidth - innerWidth),
  ease: "none",
  scrollTrigger: {
    trigger: "#bigtext",
    start: "top bottom",
    end: "bottom top",
    scrub: true,
  },
});
gsap.to(".scroll", {
  opacity: 0,
  scrollTrigger: { trigger: ".hero", start: "10% top", scrub: true },
});
document.querySelectorAll(".stats b").forEach((b) => {
  const o = { v: 0 };
  ScrollTrigger.create({
    trigger: ".stats",
    start: "top 85%",
    once: true,
    onEnter: () =>
      gsap.to(o, {
        v: +b.dataset.n,
        duration: 2,
        ease: "power2.out",
        onUpdate: () =>
          (b.textContent = Math.round(o.v).toLocaleString("it-IT")),
      }),
  });
});

/* ---------- hero: slideshow di foto reali (cartella images) ---------- */
const SL = [
  { file: "hero-road", label: "Sport e libertà" },
  { file: "hero-sport", label: "Potenza in movimento" },
  { file: "hero-showroom", label: "Eleganza su strada" },
];
const slBox = $("slides"),
  slInfo = $("slideInfo");
let si = 0;
const slEls = SL.map((s, i) => {
  const d = document.createElement("div"),
    img = new Image();
  d.className = "slide" + (i ? "" : " on");
  img.alt = "Auto sportive fotografate su strada";
  img.src = `${IMG_DIR}${s.file}.jpg`;
  d.appendChild(img);
  slBox.appendChild(d);
  return d;
});
function slText() {
  slInfo.innerHTML = `<b>${SL[si].label}</b><span>Rivoxera Motors</span>`;
}
function go(n) {
  slEls[si].classList.remove("on");
  si = (n + slEls.length) % slEls.length;
  slEls[si].classList.add("on");
  slText();
  $("count").textContent = si + 1 + " / " + slEls.length;
}
let slTimer;
const slAuto = () => {
  clearInterval(slTimer);
  slTimer = setInterval(() => go(si + 1), 5500);
};
const manual = (n) => {
  go(n);
  slAuto();
}; // dopo un click l'avanzamento automatico riparte da capo
$("next").onclick = () => manual(si + 1);
$("prev").onclick = () => manual(si - 1);
document.addEventListener("keydown", (e) => {
  if (
    scrollY < innerHeight * 0.7 &&
    !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
  ) {
    if (e.key === "ArrowRight") manual(si + 1);
    if (e.key === "ArrowLeft") manual(si - 1);
  }
});
let tx = null;
const hero0 = document.getElementById("home");
hero0.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), {
  passive: true,
});
hero0.addEventListener("touchend", (e) => {
  if (tx !== null) {
    const d = e.changedTouches[0].clientX - tx;
    if (Math.abs(d) > 50) manual(si + (d < 0 ? 1 : -1));
    tx = null;
  }
});
go(0);
slAuto();
gsap.to("#slides", {
  yPercent: 18,
  ease: "none",
  scrollTrigger: {
    trigger: ".hero",
    start: "top top",
    end: "bottom top",
    scrub: true,
  },
});
hero0.addEventListener("mouseenter", () => clearInterval(slTimer));
hero0.addEventListener("mouseleave", slAuto);
hero0.addEventListener("focusin", () => clearInterval(slTimer));
hero0.addEventListener("focusout", slAuto);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearInterval(slTimer);
    stopReviews();
  } else {
    slAuto();
    startReviews();
  }
});

const navSpy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      mainMenu
        .querySelectorAll("a")
        .forEach((link) =>
          link.classList.toggle("active", link.hash === `#${entry.target.id}`),
        );
    });
  },
  { rootMargin: "-35% 0px -55% 0px" },
);
mainMenu.querySelectorAll("a[href^='#']").forEach((link) => {
  const section = document.querySelector(link.getAttribute("href"));
  if (section) navSpy.observe(section);
});

