{
const CLE = "concours-med-1", DUREE = 7200, REPETER = 3, CIBLE = 38, L = "ABCDE", VERSION = 3;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $("#app");
let db = { err: {}, vus: {}, hist: [], stat: {}, cur: null, sel: [], mode: "blanc", n: 20, jours: {}, heure: "18:00" };
try { Object.assign(db, JSON.parse(localStorage.getItem(CLE)) || {}) } catch {}
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(db)) } catch {} };
const CH = {}; for (const m in MATIERES) for (const c in MATIERES[m].ch) CH[c] = { m, nom: MATIERES[m].ch[c] };
const MATS = Object.keys(MATIERES), PROG = Object.keys(CH).filter(c => !HORS.includes(c));
const FAM = Object.fromEntries(FAMILLES.map(f => [f.id, f]));
const jour = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` };
for (const id in db.err) if (!FAM[id]) delete db.err[id];
if (db.v !== VERSION) { // passage à la nouvelle version : aucun chapitre coché d'office, calendrier rempli avec l'historique
  db.v = VERSION; if (db.sel && db.sel.length >= PROG.length) db.sel = [];
  for (const h of db.hist) if (h.mode === "blanc" && h.n >= 40) { const k = jour(h.d); db.jours[k] = Math.max(db.jours[k] || 0, sur40(h)) }
  db.debut = Object.keys(db.jours).sort()[0] || jour();
}
db.sel = (db.sel || []).filter(c => CH[c]);
const mix = t => hasard(Math.random() * 2 ** 32).mix(t);
const pl = (n, s) => `${n} ${n > 1 ? s.split(" ").map(x => x + "s").join(" ") : s}`;
const empreinte = s => { let h = 0; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h };
const cle = (f, q) => f.annale ? q.q + q.o.join() : q.q; // deux questions d'annales peuvent partager le même énoncé
const dec = (x, n = 1) => x.toFixed(n).replace(/\.0+$/, "").replace(".", ",");
const date = t => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const hms = s => [s / 3600, s / 60 % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
const confirmer = (t, oui, f) => { $("#dlg-t").textContent = t; $("#dlg-oui").textContent = oui; $("#dlg-oui").onclick = () => { $("#dlg").close(); f() }; $("#dlg").showModal() };
$("#dlg-non").onclick = () => $("#dlg").close();

/* ---- barème : chaque matière sur 20, même coefficient, total ramené sur 40 ---- */
function sur40(h) { return h.s ?? (h.n ? 40 * h.ok / h.n : 0) }
const poids = S => { const t = {}; for (const q of S.qs) { const m = CH[q.ch].m; t[m] = (t[m] || 0) + (S.reel && q.pts || 1) } return q => 20 * (S.reel && q.pts || 1) / t[CH[q.ch].m] };
function bareme(S) {
  const w = poids(S), par = {}; for (const q of S.qs) { const p = par[CH[q.ch].m] || (par[CH[q.ch].m] = { n: 0, ok: 0, s: 0 }); p.n++; if (q.c === q.a) { p.ok++; p.s += w(q) } }
  const v = Object.values(par); return { par, total: 2 * v.reduce((a, p) => a + p.s, 0) / v.length };
}

/* ---- composition d'un sujet ---- */
// Variante jamais vue si possible (les 40 dernières de chaque notion sont mémorisées)
function variante(f, deja) {
  const vus = db.vus[f.id] || (db.vus[f.id] = []); let q, secours;
  for (let i = 0; i < 60; i++) {
    q = fabriquer(f, f.annale || f.n ? vus.length + i : Math.floor(Math.random() * 1e6));
    if (deja.has(cle(f, q))) continue;
    secours = f.annale && secours || q; if (!vus.includes(empreinte(cle(f, q)))) break;
  }
  q = secours; if (!q) return null;
  deja.add(cle(f, q)); vus.push(empreinte(cle(f, q))); if (vus.length > 40) vus.shift();
  return q;
}
const dues = chs => Object.entries(db.err).filter(([id]) => !chs || chs.includes(FAM[id].ch)).sort((a, b) => a[1].t - b[1].t).map(x => x[0]);
const ranger = qs => qs.sort((a, b) => MATS.indexOf(CH[a.ch].m) - MATS.indexOf(CH[b.ch].m));
function composer(chs, n) {
  const deja = new Set(), qs = [], cpt = {}, prendre = f => { const q = variante(f, deja); if (q) { qs.push(q); cpt[CH[f.ch].m]++ } return q };
  const mats = MATS.filter(m => chs.some(c => CH[c].m === m)); mats.forEach(m => cpt[m] = 0);
  const quota = Math.ceil(n / mats.length), pris = {};
  // 1. les erreurs à revoir, sans déséquilibrer les matières  2. les annales jamais vues  3. le reste
  for (const id of dues(chs)) { const f = FAM[id], m = CH[f.ch].m; if (qs.length < n && cpt[m] < quota && prendre(f)) { qs[qs.length - 1].retour = 1; pris[id] = 1 } }
  const files = {};
  for (const m of mats) {
    const par = mix(chs.filter(c => CH[c].m === m)).map(c => { const t = mix(FAMILLES.filter(f => f.ch === c && !pris[f.id])), neuf = f => f.annale && !(db.vus[f.id] || []).length, reste = t.filter(f => !neuf(f)); return [...t.filter(neuf), ...reste, ...reste, ...reste, ...reste] });
    files[m] = []; for (let i = 0; par.some(p => i < p.length); i++) for (const p of par) if (i < p.length) files[m].push(p[i]);
  }
  while (qs.length < n) { const m = mats.filter(m => files[m].length).sort((a, b) => cpt[a] - cpt[b])[0]; if (!m) break; prendre(files[m].shift()) }
  return ranger(qs);
}
function ouvrir(mode, qs, plus = {}) {
  if (!qs.length) return;
  db.cur = { mode, qs: qs.map(q => ({ ...q, c: null, vu: 0 })), i: 0, t0: Date.now(), ...plus }; sauver(); scrollTo(0, 0); seance();
}
const debut = f => db.cur ? confirmer("La séance en cours sera abandonnée, sans être notée.", "Abandonner et commencer", f) : f();
const complet = () => debut(() => ouvrir("blanc", composer(PROG, 56), { nom: "Sujet complet" }));
const annale = id => debut(() => ouvrir("blanc", ranger(SUJETS[id].ids.map(x => { const q = fabriquer(FAM[x], 0), v = db.vus[x] || (db.vus[x] = []), h = empreinte(cle(FAM[x], q)); if (!v.includes(h)) v.push(h); return q })), { nom: SUJETS[id].nom, reel: 1 }));

/* ---- calendrier et alerte ---- */
const fait = (k = jour()) => db.jours[k] !== undefined;
const plusJ = (k, n) => { const [a, m, j] = k.split("-").map(Number); return jour(new Date(a, m - 1, j + n, 12)) };
const manques = () => { let n = 0; for (let k = db.debut; k < jour(); k = plusJ(k, 1)) if (!fait(k)) n++; return n };
const serie = () => { let n = 0, k = fait() ? jour() : plusJ(jour(), -1); while (fait(k)) { n++; k = plusJ(k, -1) } return n };
function alerte() { // rappel discret dans la barre de navigation, hors accueil
  const ok = fait(); document.title = (ok ? "" : "(!) ") + "Concours médecine Maroc";
  return ok ? `<span class="etat vert">✓ Sujet du jour fait</span>` : `<a class="etat rouge" href="#">● Sujet du jour à faire</a>`;
}
function notifier() {
  if (fait() || db.notif === jour() || !("Notification" in window) || Notification.permission !== "granted" || new Date().toTimeString().slice(0, 5) < db.heure) return;
  db.notif = jour(); sauver(); try { new Notification("Sujet blanc du jour pas encore fait", { body: "2 h, 56 questions. Objectif 38/40." }) } catch {}
}
setInterval(notifier, 60000);
function ics() {
  const k = jour().replaceAll("-", ""), h = db.heure.replace(":", "") + "00", t = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const f = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//concours-medecine-maroc//FR", "BEGIN:VEVENT", "UID:sujet-blanc-quotidien@concours-medecine-maroc", "DTSTAMP:" + t, `DTSTART:${k}T${h}`, "DURATION:PT2H", "RRULE:FREQ=DAILY", "SUMMARY:Sujet blanc de médecine (2 h)", "DESCRIPTION:Objectif 38/40. " + location.origin + location.pathname, "URL:" + location.origin + location.pathname, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", "DESCRIPTION:Sujet blanc du jour", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([f], { type: "text/calendar" })); a.download = "sujet-blanc-quotidien.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
let mois = null;
function calendrier() {
  const auj = jour(); mois = mois || auj.slice(0, 7); const [A, M0] = mois.split("-").map(Number), vide = (new Date(A, M0 - 1, 1).getDay() + 6) % 7, nb = new Date(A, M0, 0).getDate();
  const faits = Object.keys(db.jours).length, n = manques(), peut = "Notification" in window && Notification.permission === "default";
  app.innerHTML = `<div class="deux"><div><div class="mois"><h1>${new Date(A, M0 - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</h1><div class="row"><button id="avant" aria-label="Mois précédent">‹</button><button id="apres" aria-label="Mois suivant">›</button></div></div>
  <div class="cal">${["L", "M", "M", "J", "V", "S", "D"].map(j => `<small>${j}</small>`).join("")}${"<i></i>".repeat(vide)}${Array.from({ length: nb }, (_, i) => { const k = `${mois}-${String(i + 1).padStart(2, "0")}`, f = fait(k), r = !f && k < auj && k >= db.debut; return `<div class="${f ? "f" : r ? "r" : ""} ${k === auj ? "auj" : ""}" title="${f ? dec(db.jours[k]) + "/40" : r ? "Manqué" : ""}"><span>${i + 1}</span>${f ? `<b>${dec(db.jours[k], 0)}</b>` : r ? "<b>✕</b>" : ""}</div>` }).join("")}</div>
  ${faits || n ? `<p class="doux">${pl(faits, "jour")} fait${faits > 1 ? "s" : ""}${n ? `, ${pl(n, "manqué")}` : ""}. Le chiffre est ta note sur 40.</p>` : ""}</div>
  <div><h2>Rappel quotidien</h2><div class="row" style="margin:10px 0"><input type="time" id="heure" aria-label="Heure du rappel" value="${db.heure}"><button id="ics">Ajouter à mon agenda</button></div>${peut ? `<button class="lien" id="notif">Activer aussi les alertes du navigateur</button>` : ""}
  ${db.hist.length ? `<h2 class="haut">Dernières notes</h2><ul class="notes">${db.hist.slice(-8).reverse().map(h => `<li><span>${h.nom || "Sur mesure"}<small>${date(h.d)}</small></span><b>${dec(sur40(h))}/40</b></li>`).join("")}</ul>` : ""}</div></div>`;
  const bouge = d => { mois = jour(new Date(A, M0 - 1 + d, 1, 12)).slice(0, 7); calendrier() };
  $("#avant").onclick = () => bouge(-1); $("#apres").onclick = () => bouge(1); $("#ics").onclick = ics;
  $("#heure").onchange = e => { if (e.target.value) { db.heure = e.target.value; delete db.notif; sauver() } };
  if ($("#notif")) $("#notif").onclick = () => Notification.requestPermission().then(() => { calendrier(); notifier() });
}

/* ---- le concours en chiffres ---- */
function chiffres() {
  const src = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const V = [["Tanger", 450, 52], ["Rabat", 1020, 124], ["Casablanca", 680, 112], ["Fès", 650, 82], ["Agadir", 460, 63], ["Béni Mellal", 240, 35], ["Laâyoune", 260, 30], ["Errachidia", 200, 16], ["Guelmim", 140, 13]];
  app.innerHTML = `<h1>Médecine à Tanger</h1>
  <div class="chiffres"><div><b>450</b><span>places en 2026</span></div><div><b>52<sup>e</sup></b><span>de la liste d'attente déjà appelé au 4 août 2025</span></div><div><b>12/20</b><span>pour passer l'écrit en 2026</span></div></div>
  <div class="deux egal"><section><h2>Par ville</h2><table class="hist"><tr><th>Ville</th><th>Places 2026</th><th>Liste d'attente 2025</th></tr>${V.map(([v, p, r], i) => `<tr class="${i ? "" : "moi"}"><td>${v}</td><td>${p}</td><td>${r}<sup>e</sup></td></tr>`).join("")}</table><p class="doux">Dernier rang appelé au 4 août 2025. Les appels ont continué en septembre.</p></section>
  <section><h2>Par année, tout le Maroc</h2><table class="hist"><tr><th>Année</th><th>Places</th><th>Seuil</th></tr><tr><td>2026</td><td>7 340</td><td>12/20</td></tr><tr><td>2025</td><td>6 511</td><td>12/20</td></tr><tr><td>2024</td><td>≈ 5 500</td><td>13/20</td></tr><tr><td>2023</td><td>≈ 4 865</td><td>12/20</td></tr><tr><td>2022</td><td>4 129</td><td>12/20</td></tr></table><p class="doux">Médecine, pharmacie et dentaire. Candidats : 48 079 présents en 2022, environ 109 700 inscrits en 2024 (chiffre non officiel).</p></section></div>
  <details class="sobre"><summary>Barème et sources</summary><p>Sujet national 2023 : 56 QCM en 2 h, 14 par matière, coefficients égaux, une réponse fausse vaut 0. Coche donc toujours une réponse. Sous 3/20 dans une matière, c'est éliminatoire d'après des guides récents. L'admission se fait au classement : 38/40 est ton objectif, pas un seuil officiel.</p>
  <p>Sources : ${src("https://www.tawjihnet.net/listes-dattente-medecine-pharmacie-dentaire-2025-2026/", "listes d'attente 2025")} (rangs calculés entre les affichages du 21 juillet et du 4 août), ${src("https://borjalaailm.com/liste-attente-medecine/", "places par ville")}, ${src("https://fr.le360.ma/politique/triche-au-concours-de-medecine-miraoui-promet-un-durcissement-des-sanctions-264843/", "Le360 2022")}, ${src("https://fr.hespress.com/429554-concours-de-medecine-plus-de-6-500-places-ouvertes-pour-2025-26.html", "Hespress 2025")}, ${src("https://concourspret.com/blog/guide-concours-medecine-2026", "ConcoursPrêt")}, Le Matin 2026.</p></details>`;
}

/* ---- s'entraîner ---- */
function entrainement() {
  const d = dues(), n = manques(), ok = fait(), c = db.cur, dispo = () => FAMILLES.filter(f => db.sel.includes(f.ch)).length * 2;
  app.innerHTML = `<div class="jour ${ok && !c ? "ok" : ""}"><div><h1>${c ? "Séance en cours" : ok ? "Sujet du jour fait" : "Sujet du jour à faire"}</h1><p>${c ? `${c.qs.filter(q => q.c !== null).length} réponses sur ${c.qs.length}${c.mode === "blanc" ? `, il reste ${hms(reste())}` : ""}` : ok ? `${dec(db.jours[jour()])}/40, objectif ${CIBLE}/40${serie() > 1 ? `, ${serie()} jours de suite` : ""}` : `56 questions, 2 h, objectif ${CIBLE}/40${n ? `. ${pl(n, "jour manqué")}` : ""}`}</p></div>${c ? `<button id="reprendre">Reprendre</button>` : `<button data-complet>${ok ? "En refaire un" : "Commencer"}</button>`}</div>
  <section><div class="tb"><h2>Choisir mes chapitres</h2><button class="lien" id="tout"></button></div>
  ${MATS.map(m => `<div class="mat"><button class="mt" data-m="${m}" title="Tout choisir ou tout enlever">${MATIERES[m].nom}</button><div class="puces">${Object.entries(MATIERES[m].ch).map(([c, nom]) => `<button class="ch" data-c="${c}">${nom}</button>`).join("")}</div></div>`).join("")}
  <div class="barre"><p id="choisis" aria-live="polite"></p>
    <div class="seg" role="radiogroup" aria-label="Nombre de questions">${[10, 20, 40, 56].map(v => `<label><input type="radio" name="n" value="${v}" ${db.n === v ? "checked" : ""}><span>${v}</span></label>`).join("")}</div>
    <label class="filtre"><input type="checkbox" id="chr" ${db.mode === "blanc" ? "checked" : ""}> Chrono 2 h</label>
    <button class="fort" id="go">Commencer</button></div></section>
  ${d.length ? `<section class="ligne"><h2>Mes erreurs</h2><button id="revoir">Revoir ${pl(d.length, "question")}</button></section>` : ""}
  <section class="ligne"><h2>Annales entières</h2><div class="puces">${Object.entries(SUJETS).filter(([, s]) => s.ids.length > 20).map(([id, s]) => { const h = db.hist.filter(h => h.nom === s.nom).slice(-1)[0]; return `<button data-a="${id}">${s.nom}${h ? ` <small>${dec(sur40(h))}/40</small>` : ""}</button>` }).join("")}</div></section>
  <details class="sobre"><summary>D'où viennent les questions ?</summary><p>À côté de chaque question : le nom de l'annale si l'énoncé est recopié, « Inspirée de » si les données changent, « Même thème que » pour une autre question sur la même notion. Les corrections sont rédigées pour ce site, ce ne sont pas des corrigés officiels.</p><p>Questions retirées des annales : ${Object.values(SUJETS).filter(s => s.ecartees).map(s => `${s.nom}, ${s.ecartees}`).join(" ; ")}.</p></details>`;
  const maj = () => {
    $$(".ch").forEach(b => { const v = db.sel.includes(b.dataset.c); b.classList.toggle("oui", v); b.setAttribute("aria-pressed", v) });
    const k = db.sel.length, n = Math.min(db.n, dispo()); $("#go").disabled = !k; $("#tout").textContent = k ? "Tout enlever" : "Tout choisir";
    $("#go").textContent = k ? `Commencer, ${n} questions` : "Commencer"; $("#choisis").innerHTML = k ? `<b>${pl(k, "chapitre choisi")}</b>${n < db.n ? `, ${n} questions au maximum` : ""}` : `<span class="doux">Touche les chapitres que tu veux</span>`; sauver();
  };
  $$(".ch").forEach(b => b.onclick = () => { const c = b.dataset.c; db.sel = db.sel.includes(c) ? db.sel.filter(x => x !== c) : [...db.sel, c]; maj() });
  $$("[data-m]").forEach(b => b.onclick = () => { const t = Object.keys(MATIERES[b.dataset.m].ch), v = t.every(c => db.sel.includes(c)); db.sel = db.sel.filter(c => !t.includes(c)); if (!v) db.sel.push(...t); maj() });
  $("#tout").onclick = () => { db.sel = db.sel.length ? [] : [...PROG]; maj() };
  $("#chr").onchange = e => { db.mode = e.target.checked ? "blanc" : "libre"; maj() };
  $$("[name=n]").forEach(x => x.onchange = () => { db.n = +x.value; maj() });
  $$("[data-a]").forEach(b => b.onclick = () => annale(b.dataset.a));
  $("#go").onclick = () => debut(() => ouvrir(db.mode, composer(db.sel, Math.min(db.n, dispo()))));
  if (c) $("#reprendre").onclick = seance;
  if (d.length) $("#revoir").onclick = () => debut(() => { const deja = new Set(); ouvrir("libre", ranger(d.slice(0, 56).map(id => variante(FAM[id], deja)).filter(Boolean).map(q => ({ ...q, retour: 1 }))), { nom: "Mes erreurs" }) });
  maj();
}

/* ---- navigation ---- */
const PAGES = { "": ["S'entraîner", entrainement], calendrier: ["Calendrier", calendrier], chiffres: ["Chiffres", chiffres] };
function page() {
  clearInterval(tic); onkeydown = null; const k = location.hash.slice(1), p = PAGES[k] ? k : "";
  $("#haut").innerHTML = `<nav>${Object.entries(PAGES).map(([h, [t]]) => `<a href="#${h}" ${h === p ? 'aria-current="page"' : ""}>${t}</a>`).join("")}${p ? alerte() : (alerte(), "")}</nav>`;
  PAGES[p][1](); $$("[data-complet]").forEach(b => b.onclick = complet);
}
const accueil = () => { if (location.hash.slice(1)) location.hash = ""; else page(); scrollTo(0, 0) };
addEventListener("hashchange", () => { page(); scrollTo(0, 0) });

/* ---- séance ---- */
let tic;
const origine = q => `<small class="src ${q.src && !q.src.startsWith("Originale") && q.src !== "Question originale" ? "an" : ""}">${q.src || provenance(q.id, q.q)}</small>`;
const figures = q => (q.fig || []).map(f => `<img class="fig" src="img/${f}.webp?v=3" alt="Figure du sujet">`).join("") + (q.svg ? `<div class="fig">${q.svg}</div>` : "");
const reste = () => Math.max(0, DUREE - Math.floor((Date.now() - db.cur.t0) / 1000));
const options = (q, montre, actif) => q.o.map((o, k) => { const j = montre && k === q.a, f = montre && k === q.c && !j; return `<button class="opt ${k === q.c ? "choix" : ""} ${j ? "juste" : ""} ${f ? "faux" : ""}" data-k="${k}" ${actif ? "" : "disabled"} aria-pressed="${k === q.c}"><b>${L[k]}</b><span>${o}</span>${j ? "<em>Bonne réponse</em>" : f ? "<em>Ta réponse</em>" : ""}</button>` }).join("");
const correction = q => { const c = COURS[q.lie || (FAM[q.id] || {}).lie || q.id] || COURS[COURS_CH[q.ch]]; return `<p>${q.e}</p>${c ? `<h3>Le cours</h3><p>${M(c[0])}</p><h3>Le piège</h3><p>${M(c[1])}</p>` : ""}` };
function seance() {
  const S = db.cur, blanc = S.mode === "blanc", w = poids(S); clearInterval(tic); $("#haut").innerHTML = "";
  if (blanc) { if (!reste()) return terminer(true); tic = setInterval(() => { const r = reste(), c = $("#chrono"); if (!r) return terminer(true); if (c) { c.textContent = hms(r); c.classList.toggle("fin", r < 600) } }, 500) }
  const dessiner = () => {
    const q = S.qs[S.i], p = w(q); let m = "";
    app.innerHTML = `<div class="tete"><div>${blanc ? `<div class="chrono ${reste() < 600 ? "fin" : ""}" id="chrono" role="timer">${hms(reste())}</div>` : "<h2>Sans chronomètre</h2>"}</div><div class="row"><span class="doux">${S.qs.filter(x => x.c !== null).length}/${S.qs.length} réponses</span><button id="quitter">Accueil</button><button class="fort" id="rendre">Rendre la copie</button></div></div>
    <div class="seance"><div><small class="doux">${S.nom ? S.nom + " · " : ""}${MATIERES[CH[q.ch].m].nom}, ${CH[q.ch].nom}${q.retour ? " · déjà ratée, à revoir" : ""}</small>
    <div class="row titre"><h2>Question ${S.i + 1}</h2><small class="pts" title="Sur les 20 points de la matière">${dec(p, 2)} pt${p >= 2 ? "s" : ""}</small>${origine(q)}</div><div class="enonce">${q.q}</div>${figures(q)}${options(q, q.vu, !q.vu)}
    ${q.vu ? `<div class="corr"><h2 class="${q.c === q.a ? "vert" : "rouge"}">${q.c === q.a ? "Juste" : q.c === null ? "Correction vue sans réponse : comptée fausse" : "Faux"}</h2>${correction(q)}</div>` : `<button class="lien" id="corr">Voir la correction de cette question</button>`}
    <div class="nav"><button id="prec" ${S.i ? "" : "disabled"}>Précédente</button><button id="suiv" ${S.i < S.qs.length - 1 ? "" : "disabled"}>Suivante</button></div></div>
    <div class="feuille" aria-label="Grille de réponses">${S.qs.map((x, i) => { const M = CH[x.ch].m, t = M === m ? "" : `<h3>${MATIERES[m = M].nom}</h3>`; return `${t}<button class="lig ${i === S.i ? "ici" : ""}" data-i="${i}" aria-label="Question ${i + 1}, ${x.c === null ? "sans réponse" : "réponse " + L[x.c]}"><span>${i + 1}</span>${x.o.map((_, k) => `<i class="${x.vu && k === x.a ? "v" : k === x.c ? "x" : ""}">${L[k]}</i>`).join("")}</button>` }).join("")}</div></div>`;
    $$("[data-k]").forEach(b => b.onclick = () => repondre(+b.dataset.k));
    $$("[data-i]").forEach(b => b.onclick = () => aller(+b.dataset.i));
    $("#prec").onclick = () => aller(S.i - 1); $("#suiv").onclick = () => aller(S.i + 1);
    if ($("#corr")) $("#corr").onclick = () => { const f = () => { q.vu = 1; sauver(); dessiner() }; q.c === null ? confirmer("Tu n'as pas répondu : la question sera comptée fausse et reviendra dans tes prochaines séances.", "Voir la correction", f) : f() };
    $("#quitter").onclick = () => { sauver(); accueil() };
    $("#rendre").onclick = () => { const v = S.qs.filter(x => x.c === null).length; confirmer(v ? `${v > 1 ? `${v} questions sont` : "Une question est"} sans réponse et ${v > 1 ? "seront comptées fausses" : "sera comptée fausse"}. Rendre la copie ?` : "Rendre la copie et voir ta note ?", "Rendre la copie", () => terminer()) };
  };
  const aller = i => { if (i < 0 || i >= S.qs.length) return; S.i = i; sauver(); dessiner(); if (innerWidth <= 900) scrollTo(0, 0) };
  const repondre = k => { const q = S.qs[S.i]; if (q.vu || k >= q.o.length) return; q.c = q.c === k ? null : k; sauver(); dessiner(); $(`[data-k="${k}"]`).focus({ preventScroll: true }) };
  onkeydown = e => { if (!$(".seance") || $("#dlg").open || e.ctrlKey || e.metaKey || e.altKey) return; const k = L.indexOf(e.key.toUpperCase()); if (e.key.length === 1 && k >= 0) repondre(k); else if (e.key === "ArrowRight") aller(S.i + 1); else if (e.key === "ArrowLeft") aller(S.i - 1) };
  dessiner();
}

/* ---- correction et mémoire des erreurs ---- */
function terminer(temps) {
  clearInterval(tic); if ($("#dlg").open) $("#dlg").close();
  const S = db.cur, t = Date.now(), res = {}, B = bareme(S); let ok = 0;
  for (const q of S.qs) {
    const j = q.c === q.a; ok += j; res[q.id] = (res[q.id] ?? true) && j;
    const s = db.stat[q.ch] || (db.stat[q.ch] = [0, 0]); s[0] += j; s[1]++;
  }
  for (const id in res) { // une erreur : 3 retours à venir ; un retour réussi : un de moins
    if (!res[id]) db.err[id] = { r: REPETER, t };
    else if (db.err[id]) { db.err[id].r--; db.err[id].t = t; if (db.err[id].r <= 0) delete db.err[id] }
  }
  const s = Math.round(B.total * 100) / 100, k = jour(S.t0);
  const compte = S.mode === "blanc" && S.qs.length >= 40, valide = compte && S.qs.filter(q => q.c !== null).length >= S.qs.length / 2;
  if (valide) db.jours[k] = Math.max(db.jours[k] ?? 0, s);
  db.hist.push({ d: t, mode: S.mode, nom: S.nom, ok, n: S.qs.length, s }); if (db.hist.length > 100) db.hist.shift();
  db.cur = null; sauver(); resultats(S, B, ok, temps, t, compte, valide);
}
function resultats(S, B, ok, temps, t, compte, valide) {
  const faux = new Set(S.qs.filter(q => q.c !== q.a).map(q => q.id)).size, manque = CIBLE - B.total, bas = Object.entries(B.par).filter(([, p]) => p.s < 3).map(([m]) => MATIERES[m].nom);
  $("#haut").innerHTML = ""; alerte();
  app.innerHTML = `<h1>${temps ? "Temps écoulé, copie ramassée" : "Copie corrigée"}</h1><div class="res"><div><div class="note">${dec(B.total)}<small>/40</small></div><p class="${manque <= 0 ? "vert" : "rouge"}"><b>${manque <= 0 ? `Objectif de ${CIBLE}/40 atteint` : `Il manque ${dec(manque)} point${manque >= 2 ? "s" : ""} pour ${CIBLE}/40`}</b></p><p class="doux">${ok} sur ${S.qs.length} en ${hms(Math.min(S.mode === "blanc" ? DUREE : 1e9, (t - S.t0) / 1000))}</p></div>
  <div>${Object.entries(B.par).map(([m, p]) => `<div class="jauge"><span>${MATIERES[m].nom}</span><div><i style="width:${5 * p.s}%"></i></div><b>${dec(p.s)}/20</b></div>`).join("")}</div></div>
  ${bas.length ? `<p class="rouge"><b>Sous 3/20 en ${bas.join(", ")} : note éliminatoire.</b></p>` : ""}${compte && !valide ? `<p class="rouge"><b>Jour non validé : réponds à au moins la moitié des questions.</b></p>` : ""}
  <div class="row"><button class="fort" id="acc">Accueil</button>${faux ? `<span class="doux">${pl(faux, "question")} à revoir, dans tes ${REPETER} prochains sujets sur ces chapitres</span>` : ""}</div>
  <section><div class="tb"><h2>Corrections</h2>${faux && faux < S.qs.length ? `<label class="filtre"><input type="checkbox" id="filtre"> Seulement mes erreurs</label>` : ""}</div>${S.qs.map((q, i) => `<details class="${q.c === q.a ? "bon" : ""}"><summary><b class="${q.c === q.a ? "vert" : "rouge"}">${q.c === q.a ? "Juste" : q.c === null ? "Vide" : "Faux"}</b><div>${i + 1}. ${q.q} ${origine(q)}</div></summary><div class="in">${figures(q)}${options(q, 1, 0)}<div class="corr">${correction(q)}</div></div></details>`).join("")}</section>`;
  $("#acc").onclick = accueil; if ($("#filtre")) $("#filtre").onchange = e => $$("details.bon").forEach(d => d.hidden = e.target.checked); scrollTo(0, 0);
}
sauver(); db.cur && db.cur.mode === "blanc" && !reste() ? terminer(true) : db.cur ? seance() : page(); notifier();
document.addEventListener("visibilitychange", () => { if (!document.hidden && $("#haut nav")) { notifier(); if (db.vuLe !== jour()) { db.vuLe = jour(); page() } } });
}
