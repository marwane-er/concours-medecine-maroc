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
function alerte() {
  const ok = fait(), n = manques(); document.title = (ok ? "" : "(!) ") + "Concours médecine Maroc";
  return ok ? `<div class="alerte ok" role="status"><b>Sujet blanc du jour fait : ${dec(db.jours[jour()])}/40</b><span>${serie() > 1 ? `${serie()} jours de suite. ` : ""}${db.jours[jour()] >= CIBLE ? "Objectif atteint." : `Objectif : ${CIBLE}/40.`}</span></div>`
    : `<div class="alerte" role="alert"><b>Sujet blanc du jour pas encore fait</b><span>${n ? `${pl(n, "jour")} manqué${n > 1 ? "s" : ""} depuis le début.` : "Il faut en faire au moins un par jour."}</span>${db.cur ? "" : `<button class="inv" data-complet>Le commencer, 2 h</button>`}</div>`;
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
  const faits = Object.values(db.jours), N = "Notification" in window ? Notification.permission : "absent";
  app.innerHTML = `<h1>Un sujet blanc par jour</h1><p>Un jour est validé quand tu rends une séance blanche d'au moins 40 questions en ayant répondu à la moitié. Le sujet complet du jour et les annales complètes comptent.</p>
  <div class="chiffres"><div><b>${faits.length}</b><span>${faits.length > 1 ? "jours validés" : "jour validé"}</span></div><div><b>${serie()}</b><span>de suite</span></div><div><b>${manques()}</b><span>${manques() > 1 ? "jours manqués" : "jour manqué"}</span></div><div><b>${faits.filter(x => x >= CIBLE).length}</b><span>à ${CIBLE}/40 ou plus</span></div></div>
  <div class="deux"><div><div class="mois"><button id="avant" aria-label="Mois précédent">‹</button><h2>${new Date(A, M0 - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</h2><button id="apres" aria-label="Mois suivant">›</button></div>
  <div class="cal">${["lun", "mar", "mer", "jeu", "ven", "sam", "dim"].map(j => `<small>${j}</small>`).join("")}${"<i></i>".repeat(vide)}${Array.from({ length: nb }, (_, i) => { const k = `${mois}-${String(i + 1).padStart(2, "0")}`, f = fait(k), r = !f && k < auj && k >= db.debut; return `<div class="${f ? "f" : r ? "r" : ""} ${k === auj ? "auj" : ""}"><span>${i + 1}</span><b>${f ? dec(db.jours[k], 0) + "/40" : r ? "manqué" : k === auj ? "à faire" : ""}</b></div>` }).join("")}</div></div>
  <div class="rappels"><h2>Rappels</h2><label>Heure du rappel <input type="time" id="heure" value="${db.heure}"></label>
  <h3>Dans l'agenda du téléphone</h3><p>Télécharge ce fichier et ouvre-le : un rappel sonne chaque jour à l'heure choisie, même si le site est fermé.</p><button class="fort" id="ics">Ajouter à mon agenda</button>
  <h3>Dans ce navigateur</h3><p>${N === "granted" ? "Alertes activées. Elles apparaissent à l'heure choisie tant que le site est ouvert dans un onglet." : N === "denied" ? "Alertes bloquées pour ce site dans les réglages du navigateur." : N === "absent" ? "Ce navigateur ne permet pas les alertes." : "Une alerte apparaît à l'heure choisie si le sujet n'est pas fait et que le site est ouvert."}</p>${N === "default" ? `<button id="notif">Activer les alertes</button>` : ""}</div></div>`;
  const bouge = d => { mois = jour(new Date(A, M0 - 1 + d, 1, 12)).slice(0, 7); calendrier() };
  $("#avant").onclick = () => bouge(-1); $("#apres").onclick = () => bouge(1); $("#ics").onclick = ics;
  $("#heure").onchange = e => { if (e.target.value) { db.heure = e.target.value; delete db.notif; sauver() } };
  if ($("#notif")) $("#notif").onclick = () => Notification.requestPermission().then(() => { calendrier(); notifier() });
}

/* ---- le concours en chiffres ---- */
function chiffres() {
  const src = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, np = `<span class="doux">non trouvé</span>`;
  const V = [["Tanger", 450, 52, 450], ["Rabat", 1020, 124, 780], ["Casablanca", 680, 112, 700], ["Marrakech", 650, null, 650], ["Fès", 650, 82, 620], ["Oujda", 540, null, null], ["Agadir", 460, 63, 400], ["Laâyoune", 260, 30, 300], ["Béni Mellal", 240, 35, 240], ["Errachidia", 200, 16, 200], ["Guelmim", 140, 13, 120], ["Kénitra", 250, null, null], ["Settat", 250, null, null]];
  app.innerHTML = `<h1>Le concours en chiffres</h1>
  <section><h2>Dernier admis en médecine, par ville</h2><p>Les facultés ne publient pas le rang final du dernier admis, et je ne l'ai trouvé nulle part. Ce que l'on peut mesurer : jusqu'où la liste d'attente était descendue entre les affichages du 21 juillet et du 4 août 2025. Les appels ont continué en septembre : le rang final est donc plus loin.</p>
  <div class="large"><table class="hist"><tr><th>Ville</th><th>Places en médecine 2026</th><th>Liste d'attente 2025</th><th>Rang atteint au 4 août 2025</th></tr>${V.map(([v, p, r, l], i) => `<tr class="${i ? "" : "moi"}"><td>${v}${i ? "" : " · ta ville"}</td><td>${p}</td><td>${l ? l + " noms" : np}</td><td>${r ? `<b>${r}<sup>e</sup></b> de la liste d'attente` : np}</td></tr>`).join("")}</table></div>
  <p class="doux">Exemple pour Tanger : les 52 premiers de la liste d'attente étaient déjà appelés au 4 août 2025. Kénitra et Settat : aucune liste 2025 trouvée. Sources : ${src("https://www.tawjihnet.net/listes-dattente-medecine-pharmacie-dentaire-2025-2026/", "listes d'attente 2025 (Tawjihnet)")}, avancée calculée en comparant les deux affichages ; ${src("https://borjalaailm.com/liste-attente-medecine/", "places 2026 par ville")}.</p></section>
  <section><h2>Participants, année par année</h2><div class="large"><table class="hist"><tr><th>Année</th><th>Candidats</th><th>Places (médecine, pharmacie, dentaire)</th><th>Seuil pour passer l'écrit</th></tr>
  <tr><td>2026</td><td>${np}</td><td>7 340, dont 5 790 en médecine</td><td>12/20</td></tr><tr><td>2025</td><td>${np}</td><td>6 511, dont 5 140 en médecine</td><td>12/20</td></tr><tr><td>2024</td><td>plus de 109 698 candidatures <small class="doux">(source non officielle)</small></td><td>environ 5 500</td><td>13/20</td></tr><tr><td>2023</td><td>${np}</td><td>environ 4 865</td><td>12/20</td></tr><tr><td>2022</td><td><b>48 079 présents</b> sur 61 336 au-dessus du seuil</td><td>4 129 admis</td><td>12/20</td></tr></table></div>
  <p class="doux">En 2022, environ 1 présent sur 12 a été admis. Sources : ${src("https://fr.le360.ma/politique/triche-au-concours-de-medecine-miraoui-promet-un-durcissement-des-sanctions-264843/", "Le360, 2022")} ; ${src("https://concourspret.com/blog/guide-concours-medecine-2026", "ConcoursPrêt, 2024")} ; ${src("https://fr.hespress.com/429554-concours-de-medecine-plus-de-6-500-places-ouvertes-pour-2025-26.html", "Hespress, 2025")}. Places 2026 : Le Matin.</p></section>
  <section><h2>Passer le concours à Tanger</h2><p>450 places en médecine en 2026. La faculté recrute dans les provinces de Tanger-Assilah, Tétouan, Fahs-Anjra, M'diq-Fnideq, Al Hoceïma, Ouezzane, Chefchaouen et Larache. L'écrit a eu lieu le 19 juillet en 2025 et le 18 juillet en 2026. La date de 2027 n'était pas encore publiée au 1<sup>er</sup> janvier 2027.</p></section>
  <section><h2>Barème</h2><p>Sujet national de 2023 : 56 QCM en 2 h, 14 par matière, coefficient 1 pour chacune, aucun point retiré pour une réponse fausse, calculatrice interdite. Il faut donc toujours cocher une réponse.</p><p>Tanger et Fès 2018 : 16 questions par matière, les 7 premières à 2 points, les 6 suivantes à 0,75 et les 3 dernières à 0,5.</p><p>Ici, chaque matière est notée sur 20 et le total est ramené sur 40, avec ton objectif de ${CIBLE}/40. Ce seuil est le tien : aucune source officielle ne publie de note minimale, l'admission se fait au classement. Des guides récents signalent qu'une note sous 3/20 dans une matière est éliminatoire.</p></section>`;
}

/* ---- s'entraîner ---- */
function entrainement() {
  const d = dues(), dispo = () => FAMILLES.filter(f => db.sel.includes(f.ch)).length * 2, sc = db.hist.filter(h => h.mode === "blanc").slice(-1)[0];
  app.innerHTML = `<h1>Objectif ${CIBLE}/40</h1>
  ${db.cur ? `<div class="bande"><div><h2>Une séance est en cours</h2><p>${db.cur.qs.filter(q => q.c !== null).length} réponses sur ${db.cur.qs.length}${db.cur.mode === "blanc" ? ", le chronomètre tourne toujours" : ""}.</p></div><button class="fort" id="reprendre">Reprendre</button></div>` : ""}
  <section class="bloc"><div class="tb"><div><h2>Sujet blanc complet</h2><p>56 questions, 14 par matière, 2 h. Comme le jour du concours, tous les chapitres.${sc ? ` Dernière note : <b>${dec(sur40(sc))}/40</b>.` : ""}</p></div><button class="fort" data-complet>Commencer le sujet complet</button></div></section>
  <section class="bloc"><div class="tb"><div><h2>Sujet sur mesure</h2><p>Touche les chapitres que tu veux dans ton sujet. Rouge avec ✓ : il y est. Blanc avec + : il n'y est pas.</p></div><div class="row"><button id="tout">Tout choisir</button><button id="rien">Tout enlever</button></div></div>
  <div class="grille">${MATS.map(m => `<div class="mat"><div class="mt"><h3>${MATIERES[m].nom}</h3><small data-n="${m}"></small><button class="lien" data-m="${m}"></button></div>${Object.entries(MATIERES[m].ch).map(([c, nom]) => { const s = db.stat[c]; return `<button class="ch" data-c="${c}"><i aria-hidden="true"></i><span>${nom}</span>${s ? `<small title="Réussite">${Math.round(100 * s[0] / s[1])} %</small>` : ""}</button>` }).join("")}</div>`).join("")}</div>
  <div class="barre"><p id="choisis" aria-live="polite"></p>
    <fieldset><legend>Questions</legend><div class="seg">${[10, 20, 40, 56].map(v => `<label><input type="radio" name="n" value="${v}" ${db.n === v ? "checked" : ""}><span>${v}</span></label>`).join("")}</div></fieldset>
    <fieldset><legend>Chronomètre</legend><div class="seg">${[["blanc", "2 h"], ["libre", "Sans"]].map(([v, t]) => `<label><input type="radio" name="mode" value="${v}" ${db.mode === v ? "checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>
    <button class="fort" id="go">Commencer</button></div></section>
  ${d.length ? `<section class="bloc"><div class="tb"><div><h2>${pl(d.length, "erreur")} à revoir</h2><p>Chaque question ratée revient ${REPETER} fois, avec une variante, dans les sujets qui contiennent son chapitre.</p></div><button id="revoir">Ne travailler que mes erreurs</button></div></section>` : ""}
  <section class="bloc"><div><h2>Refaire une annale entière</h2><p>Les vraies questions, dans l'ordre, avec le barème imprimé sur le sujet et 2 h de chronomètre.</p></div><div class="annales">${Object.entries(SUJETS).filter(([, s]) => s.ids.length > 20).map(([id, s]) => { const h = db.hist.filter(h => h.nom === s.nom).slice(-1)[0]; return `<button data-a="${id}"><b>${s.nom}</b><small>${s.ids.length} questions${s.ecartees ? ` sur ${s.total}` : ""}</small><small>${h ? `Dernière note : ${dec(sur40(h))}/40` : "Jamais fait"}</small></button>` }).join("")}</div>
  <details class="sobre"><summary>Questions retirées de ces sujets, et pourquoi</summary><ul>${Object.values(SUJETS).filter(s => s.ecartees).map(s => `<li><b>${s.nom}</b> : ${s.ecartees}.</li>`).join("")}</ul></details></section>
  ${db.hist.length ? `<section><h2>Dernières séances</h2><table class="hist"><tr><th>Date</th><th>Séance</th><th>Justes</th><th>Note</th></tr>${db.hist.slice(-8).reverse().map(h => `<tr><td>${date(h.d)}</td><td>${h.nom || (h.mode === "blanc" ? "Sur mesure, 2 h" : "Sans chronomètre")}</td><td>${h.ok}/${h.n}</td><td><b>${dec(sur40(h))}/40</b></td></tr>`).join("")}</table></section>` : ""}
  <footer><p>La provenance est écrite à côté de chaque question. Le nom de l'annale seul : énoncé recopié. « Inspirée de » : même exercice, autres données. « Même thème que » : autre question sur la même notion. « Hors cadre » : notion tombée dans un ancien sujet, mais absente du cadre de référence de juillet 2022.</p><p>Les corrections ont été rédigées pour ce site, ce ne sont pas des corrigés officiels. Site indépendant, sans lien avec le ministère ni les facultés. Ta progression reste dans ce navigateur.</p></footer>`;
  const maj = () => {
    $$(".ch").forEach(b => { const v = db.sel.includes(b.dataset.c); b.classList.toggle("oui", v); b.setAttribute("aria-pressed", v); b.firstElementChild.textContent = v ? "✓" : "+" });
    for (const m of MATS) { const t = Object.keys(MATIERES[m].ch), k = t.filter(c => db.sel.includes(c)).length; $(`[data-n=${m}]`).textContent = `${k} choisi${k > 1 ? "s" : ""} sur ${t.length}`; $(`[data-m=${m}]`).textContent = k === t.length ? "Tout enlever" : "Tout choisir" }
    const k = db.sel.length, n = Math.min(db.n, dispo()), e = Math.min(n, dues(db.sel).length); $("#go").disabled = !k;
    $("#go").textContent = k ? `Commencer, ${n} questions` : "Choisis un chapitre";
    $("#choisis").innerHTML = k ? `<b>${pl(k, "chapitre choisi")}</b><br><span class="doux">${db.sel.slice(0, 4).map(c => CH[c].nom).join(", ")}${k > 4 ? ` et ${pl(k - 4, "autre")}` : ""}${e ? `. ${pl(e, "erreur")} à revoir dedans` : ""}</span>` : `<b>Aucun chapitre choisi</b><br><span class="doux">Touche un chapitre pour l'ajouter.</span>`; sauver();
  };
  $$(".ch").forEach(b => b.onclick = () => { const c = b.dataset.c; db.sel = db.sel.includes(c) ? db.sel.filter(x => x !== c) : [...db.sel, c]; maj() });
  $$("[data-m]").forEach(b => b.onclick = () => { const t = Object.keys(MATIERES[b.dataset.m].ch), v = t.every(c => db.sel.includes(c)); db.sel = db.sel.filter(c => !t.includes(c)); if (!v) db.sel.push(...t); maj() });
  $("#tout").onclick = () => { db.sel = [...PROG]; maj() }; $("#rien").onclick = () => { db.sel = []; maj() };
  $$("[name=mode]").forEach(x => x.onchange = () => { db.mode = x.value; maj() });
  $$("[name=n]").forEach(x => x.onchange = () => { db.n = +x.value; maj() });
  $$("[data-a]").forEach(b => b.onclick = () => annale(b.dataset.a));
  $("#go").onclick = () => debut(() => ouvrir(db.mode, composer(db.sel, Math.min(db.n, dispo()))));
  if (db.cur) $("#reprendre").onclick = seance;
  if (d.length) $("#revoir").onclick = () => debut(() => { const deja = new Set(); ouvrir("libre", ranger(d.slice(0, 56).map(id => variante(FAM[id], deja)).filter(Boolean).map(q => ({ ...q, retour: 1 }))), { nom: "Mes erreurs" }) });
  maj();
}

/* ---- navigation ---- */
const PAGES = { "": ["S'entraîner", entrainement], calendrier: ["Calendrier", calendrier], chiffres: ["Chiffres", chiffres] };
function page() {
  clearInterval(tic); onkeydown = null; const k = location.hash.slice(1), p = PAGES[k] ? k : "";
  $("#haut").innerHTML = `<nav>${Object.entries(PAGES).map(([h, [t]]) => `<a href="#${h}" ${h === p ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>${alerte()}`;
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
const correction = q => { const c = COURS[q.lie || (FAM[q.id] || {}).lie || q.id] || COURS[COURS_CH[q.ch]]; return `<h3>Résolution de cette question</h3><p>La bonne réponse est <b>${L[q.a]}</b>.</p><p>${q.e}</p>${c ? `<h3>Rappel de cours et méthode</h3><p>${M(c[0])}</p><h3>Piège à éviter</h3><p>${M(c[1])}</p>` : ""}` };
function seance() {
  const S = db.cur, blanc = S.mode === "blanc", w = poids(S); clearInterval(tic); $("#haut").innerHTML = "";
  if (blanc) { if (!reste()) return terminer(true); tic = setInterval(() => { const r = reste(), c = $("#chrono"); if (!r) return terminer(true); if (c) { c.textContent = hms(r); c.classList.toggle("fin", r < 600) } }, 500) }
  const dessiner = () => {
    const q = S.qs[S.i], p = w(q); let m = "";
    app.innerHTML = `<div class="tete"><div>${blanc ? `<div class="chrono ${reste() < 600 ? "fin" : ""}" id="chrono" role="timer">${hms(reste())}</div>` : "<h2>Sans chronomètre</h2>"}</div><div class="row"><span class="doux">${S.qs.filter(x => x.c !== null).length}/${S.qs.length} réponses</span><button id="quitter">Accueil</button><button class="fort" id="rendre">Rendre la copie</button></div></div>
    <div class="seance"><div><small class="doux">${S.nom ? S.nom + " · " : ""}${MATIERES[CH[q.ch].m].nom}, ${CH[q.ch].nom}${q.retour ? " · déjà ratée, à revoir" : ""}</small>
    <div class="row titre"><h2>Question ${S.i + 1}</h2><small class="pts" title="Sur les 20 points de la matière">${dec(p, 2)} ${p >= 2 ? "points" : "point"} sur 20</small>${origine(q)}</div><div class="enonce">${q.q}</div>${figures(q)}${options(q, q.vu, !q.vu)}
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
  const aller = i => { if (i < 0 || i >= S.qs.length) return; S.i = i; sauver(); dessiner(); if (innerWidth <= 1000) scrollTo(0, 0) };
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
  <div>${Object.entries(B.par).map(([m, p]) => `<div class="jauge"><span>${MATIERES[m].nom}</span><div><i style="width:${5 * p.s}%"></i></div><b>${dec(p.s)}/20</b></div>`).join("")}<p class="doux">${S.reel && S.qs.some(q => q.pts) ? "Points imprimés sur le sujet, ramenés à 20 par matière." : "Dans une matière, chaque question vaut autant."} Matières à coefficient égal, aucun point retiré pour une erreur.</p></div></div>
  ${bas.length ? `<div class="alerte"><b>Sous 3/20 en ${bas.join(", ")}</b><span>D'après des guides récents, c'est éliminatoire même avec une bonne moyenne.</span></div>` : ""}
  ${compte ? `<div class="alerte ${valide ? "ok" : ""}"><b>${valide ? "Jour validé dans ton calendrier" : "Jour non validé"}</b><span>${valide ? "" : "Il faut répondre à au moins la moitié des questions."}</span></div>` : ""}
  <div class="bande"><div><h2>${faux ? `${pl(faux, "question")} à retravailler` : "Aucune erreur"}</h2><p>${faux ? `Elles reviendront ${REPETER} fois, avec des variantes, dans tes prochains sujets sur ces chapitres.` : "Rien de nouveau à revoir."}</p></div><button class="fort" id="acc">Retour à l'accueil</button></div>
  <section><div class="tb"><h2>Correction détaillée</h2>${faux && faux < S.qs.length ? `<label class="filtre"><input type="checkbox" id="filtre"> Seulement mes erreurs</label>` : ""}</div>${S.qs.map((q, i) => `<details class="${q.c === q.a ? "bon" : ""}"><summary><b class="${q.c === q.a ? "vert" : "rouge"}">${q.c === q.a ? "Juste" : q.c === null ? "Vide" : "Faux"}</b><div>${i + 1}. ${q.q} ${origine(q)}</div></summary><div class="in">${figures(q)}${options(q, 1, 0)}<div class="corr">${correction(q)}</div></div></details>`).join("")}</section>`;
  $("#acc").onclick = accueil; if ($("#filtre")) $("#filtre").onchange = e => $$("details.bon").forEach(d => d.hidden = e.target.checked); scrollTo(0, 0);
}
sauver(); db.cur && db.cur.mode === "blanc" && !reste() ? terminer(true) : db.cur ? seance() : page(); notifier();
document.addEventListener("visibilitychange", () => { if (!document.hidden && $("#haut nav")) { notifier(); if (db.vuLe !== jour()) { db.vuLe = jour(); page() } } });
}
