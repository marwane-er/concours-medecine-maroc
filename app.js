{
const CLE = "concours-med-1", DUREE = 7200, REPETER = 3, L = "ABCDE";
const $ = s => document.querySelector(s), app = $("#app");
let db = { err: {}, vus: {}, hist: [], stat: {}, cur: null, sel: null, mode: "blanc", n: 56 };
try { Object.assign(db, JSON.parse(localStorage.getItem(CLE)) || {}) } catch {}
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(db)) } catch {} };
const CH = {}; for (const m in MATIERES) for (const c in MATIERES[m].ch) CH[c] = { m, nom: MATIERES[m].ch[c] };
const FAM = Object.fromEntries(FAMILLES.map(f => [f.id, f]));
for (const id in db.err) if (!FAM[id]) delete db.err[id];
if (!db.sel) db.sel = Object.keys(CH);
db.sel = db.sel.filter(c => CH[c]);
const mix = t => hasard(Math.random() * 2 ** 32).mix(t);
const pl = (n, s) => `${n} ${s}${n > 1 ? "s" : ""}`;
const empreinte = s => { let h = 0; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h };
const date = t => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const note = (a, b) => b ? (20 * a / b).toFixed(1).replace(".", ",") : "–";
const hms = s => [s / 3600, s / 60 % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
const confirmer = (t, oui, f) => { $("#dlg-t").textContent = t; $("#dlg-oui").textContent = oui; $("#dlg-oui").onclick = () => { $("#dlg").close(); f() }; $("#dlg").showModal() };
$("#dlg-non").onclick = () => $("#dlg").close();

/* ---- composition d'un sujet ---- */
// Variante jamais vue si possible (les 40 dernières de chaque notion sont mémorisées)
function variante(f, deja) {
  const vus = db.vus[f.id] || (db.vus[f.id] = []); let q, h, secours;
  for (let i = 0; i < 60; i++) {
    q = fabriquer(f, f.annale ? vus.length + i : f.n ? vus.length + i : Math.floor(Math.random() * 1e6)); h = empreinte(q.q);
    if (deja.has(q.q)) continue;
    secours = q; if (!vus.includes(h)) break;
  }
  q = secours; if (!q) return null;
  deja.add(q.q); vus.push(empreinte(q.q)); if (vus.length > 40) vus.shift();
  return q;
}
const dues = chs => Object.entries(db.err).filter(([id]) => !chs || chs.includes(FAM[id].ch)).sort((a, b) => a[1].t - b[1].t).map(x => x[0]);
function composer(chs, n) {
  const deja = new Set(), qs = [], cpt = {}, prendre = f => { const q = variante(f, deja); if (q) { qs.push(q); cpt[CH[f.ch].m]++ } return q };
  const mats = Object.keys(MATIERES).filter(m => chs.some(c => CH[c].m === m)); mats.forEach(m => cpt[m] = 0);
  const utilisees = {};
  for (const id of dues(chs).slice(0, n)) if (prendre(FAM[id])) { qs[qs.length - 1].retour = 1; utilisees[id] = 1 }
  // files par matière : on alterne les chapitres, chaque notion au plus 4 fois
  const files = Object.fromEntries(mats.map(m => [m, chs.filter(c => CH[c].m === m)]));
  for (const m of mats) {
    const par = mix(files[m]).map(c => { const fs = mix(FAMILLES.filter(f => f.ch === c)).sort((a, b) => !!b.annale - !!a.annale || (utilisees[a.id] || 0) - (utilisees[b.id] || 0)); return Array(4).fill(fs).flat() });
    files[m] = []; for (let i = 0; par.some(p => i < p.length); i++) for (const p of par) if (i < p.length) files[m].push(p[i]);
  }
  while (qs.length < n) {
    const m = mats.filter(m => files[m].length).sort((a, b) => cpt[a] - cpt[b])[0]; if (!m) break;
    prendre(files[m].shift());
  }
  const ordre = Object.keys(MATIERES); return qs.sort((a, b) => ordre.indexOf(CH[a.ch].m) - ordre.indexOf(CH[b.ch].m));
}
function lancer(mode, chs, n) {
  const qs = composer(chs, n); if (!qs.length) return;
  db.cur = { mode, qs: qs.map(q => ({ ...q, c: null, vu: 0 })), i: 0, t0: Date.now() };
  sauver(); scrollTo(0, 0); seance();
}

/* ---- accueil ---- */
function accueil() {
  clearInterval(tic);
  const d = dues(), dispo = () => FAMILLES.filter(f => db.sel.includes(f.ch)).length * 4;
  app.innerHTML = `<h1>Compose ton sujet de concours</h1>
  <p>Noircis les chapitres à travailler. Le sujet ne contiendra que ceux-là, en QCM à cinq propositions, une seule juste, sans calculatrice.</p>
  ${db.cur ? `<div class="bande"><div><h2>Une séance est en cours</h2><p>${db.cur.qs.filter(q => q.c !== null).length} réponses sur ${db.cur.qs.length}${db.cur.mode === "blanc" ? ", le chronomètre tourne toujours" : ""}.</p></div><button class="fort" id="reprendre">Reprendre</button></div>` : ""}
  <div class="grille">${Object.entries(MATIERES).map(([m, M]) => `<div class="mat"><button data-m="${m}">${M.nom}<small></small></button>${Object.entries(M.ch).map(([c, nom]) => { const s = db.stat[c]; return `<label class="ch"><input type="checkbox" id="c-${c}" value="${c}" ${db.sel.includes(c) ? "checked" : ""}><span>${nom}</span>${s ? `<small title="Réussite">${Math.round(100 * s[0] / s[1])} %</small>` : ""}</label>` }).join("")}</div>`).join("")}</div>
  <div class="barre">
    <fieldset><legend>Type de séance</legend><div class="seg">${[["blanc", "Séance blanche, 2 h"], ["libre", "Sans chronomètre"]].map(([v, t]) => `<label><input type="radio" name="mode" value="${v}" ${db.mode === v ? "checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>
    <fieldset><legend>Questions</legend><div class="seg">${[10, 20, 40, 56].map(v => `<label><input type="radio" name="n" value="${v}" ${db.n === v ? "checked" : ""}><span>${v}</span></label>`).join("")}</div></fieldset>
    <p id="info" class="doux" style="margin:0"></p><button class="fort" id="go">Commencer</button></div>
  ${d.length ? `<div class="bande"><div><h2>${pl(d.length, "notion")} à revoir</h2><p>Chaque erreur revient ${REPETER} fois, avec d'autres données, dans les séances qui contiennent son chapitre.</p></div><button id="revoir">Ne travailler que mes erreurs</button></div>` : ""}
  ${db.hist.length ? `<section><h2>Dernières séances</h2><table class="hist"><tr><th>Date</th><th>Séance</th><th>Justes</th><th>Note</th></tr>${db.hist.slice(-8).reverse().map(h => `<tr><td>${date(h.d)}</td><td>${h.mode === "blanc" ? "Blanche" : "Libre"}</td><td>${h.ok}/${h.n}</td><td><b>${note(h.ok, h.n)}</b></td></tr>`).join("")}</table></section>` : ""}
  <footer><p>Chapitres : cadre de référence officiel du concours commun (juillet 2022). La provenance est écrite à côté de chaque question : l'annale seule si l'énoncé est recopié, « Inspirée de » si le même exercice est repris avec d'autres données, « Question originale » sinon. Site indépendant, sans lien avec le ministère ni les facultés.</p><p>Ta progression est enregistrée dans ce navigateur uniquement.</p></footer>`;
  const maj = () => {
    for (const b of document.querySelectorAll("[data-m]")) { const t = Object.keys(MATIERES[b.dataset.m].ch), k = t.filter(c => db.sel.includes(c)).length; b.lastElementChild.textContent = k === t.length ? "Tout retirer" : "Tout cocher" }
    const n = Math.min(db.n, dispo()), e = dues(db.sel).length; $("#go").disabled = !db.sel.length;
    $("#info").textContent = !db.sel.length ? "Choisis au moins un chapitre." : (n < db.n ? `${n} questions au maximum avec ce choix. ` : "") + (e ? `Dont ${pl(Math.min(e, n), "question")} déjà ratée${Math.min(e, n) > 1 ? "s" : ""}.` : ""); sauver();
  };
  app.querySelectorAll(".ch input").forEach(x => x.onchange = () => { db.sel = [...app.querySelectorAll(".ch input:checked")].map(y => y.value); maj() });
  app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { const t = b.parentNode.querySelectorAll("input"), v = ![...t].every(x => x.checked); t.forEach(x => x.checked = v); t[0].onchange() });
  app.querySelectorAll("[name=mode]").forEach(x => x.onchange = () => { db.mode = x.value; maj() });
  app.querySelectorAll("[name=n]").forEach(x => x.onchange = () => { db.n = +x.value; maj() });
  const debut = f => db.cur ? confirmer("La séance en cours sera abandonnée, sans être notée.", "Abandonner et commencer", f) : f();
  $("#go").onclick = () => debut(() => lancer(db.mode, db.sel, Math.min(db.n, dispo())));
  if (db.cur) $("#reprendre").onclick = seance;
  if (d.length) $("#revoir").onclick = () => debut(() => { const ids = d.slice(0, 56), deja = new Set(), qs = ids.map(id => variante(FAM[id], deja)).filter(Boolean); db.cur = { mode: "libre", qs: qs.map(q => ({ ...q, retour: 1, c: null, vu: 0 })), i: 0, t0: Date.now() }; sauver(); scrollTo(0, 0); seance() });
  maj();
}

/* ---- séance ---- */
let tic;
const origine = q => { const s = q.src || provenance(q.id, q.q); return `<small class="src ${s === "Question originale" ? "" : "an"}">${s}</small>` };
const reste = () => Math.max(0, DUREE - Math.floor((Date.now() - db.cur.t0) / 1000));
const options = (q, montre, actif) => q.o.map((o, k) => { const j = montre && k === q.a, f = montre && k === q.c && !j; return `<button class="opt ${k === q.c ? "choix" : ""} ${j ? "juste" : ""} ${f ? "faux" : ""}" data-k="${k}" ${actif ? "" : "disabled"} aria-pressed="${k === q.c}"><b>${L[k]}</b><span>${o}</span>${j ? "<em>Bonne réponse</em>" : f ? "<em>Ta réponse</em>" : ""}</button>` }).join("");
function seance() {
  const S = db.cur, blanc = S.mode === "blanc"; clearInterval(tic);
  if (blanc) { if (!reste()) return terminer(true); tic = setInterval(() => { const r = reste(), c = $("#chrono"); if (!r) return terminer(true); if (c) { c.textContent = hms(r); c.classList.toggle("fin", r < 600) } }, 500) }
  const dessiner = () => {
    const q = S.qs[S.i]; let m = "";
    app.innerHTML = `<div class="tete"><div>${blanc ? `<div class="chrono ${reste() < 600 ? "fin" : ""}" id="chrono" role="timer">${hms(reste())}</div>` : "<h2>Entraînement libre</h2>"}</div><div class="row"><span class="doux">${S.qs.filter(x => x.c !== null).length}/${S.qs.length} réponses</span><button id="quitter">Accueil</button><button class="fort" id="rendre">Rendre la copie</button></div></div>
    <div class="seance"><div><small class="doux">${MATIERES[CH[q.ch].m].nom}, ${CH[q.ch].nom}${q.retour ? " · déjà ratée, à revoir" : ""}</small>
    <div class="row titre"><h2>Question ${S.i + 1}</h2>${origine(q)}</div><p class="enonce">${q.q}</p>${options(q, q.vu, !q.vu)}
    ${q.vu ? `<div class="corr"><h2>${q.c === q.a ? "Juste" : q.c === null ? "Correction vue sans réponse : comptée fausse" : "Faux"}</h2><p>${q.e}</p></div>` : `<button class="lien" id="corr">Voir la correction de cette question</button>`}
    <div class="nav"><button id="prec" ${S.i ? "" : "disabled"}>Précédente</button><button id="suiv" ${S.i < S.qs.length - 1 ? "" : "disabled"}>Suivante</button></div></div>
    <div class="feuille" aria-label="Grille de réponses">${S.qs.map((x, i) => { const M = CH[x.ch].m, t = M === m ? "" : `<h3>${MATIERES[m = M].nom}</h3>`; return `${t}<button class="lig ${i === S.i ? "ici" : ""}" data-i="${i}" aria-label="Question ${i + 1}, ${x.c === null ? "sans réponse" : "réponse " + L[x.c]}"><span>${i + 1}</span>${[...L].map((l, k) => `<i class="${x.vu && k === x.a ? "v" : k === x.c ? "x" : ""}">${l}</i>`).join("")}</button>` }).join("")}</div></div>`;
    app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => repondre(+b.dataset.k));
    app.querySelectorAll("[data-i]").forEach(b => b.onclick = () => aller(+b.dataset.i));
    $("#prec").onclick = () => aller(S.i - 1); $("#suiv").onclick = () => aller(S.i + 1);
    if ($("#corr")) $("#corr").onclick = () => { const f = () => { q.vu = 1; sauver(); dessiner() }; q.c === null ? confirmer("Tu n'as pas répondu : la question sera comptée fausse et reviendra dans tes prochaines séances.", "Voir la correction", f) : f() };
    $("#quitter").onclick = () => { sauver(); accueil(); scrollTo(0, 0) };
    $("#rendre").onclick = () => { const v = S.qs.filter(x => x.c === null).length; confirmer(v ? `${v > 1 ? `${v} questions sont` : "Une question est"} sans réponse et ${v > 1 ? "seront comptées fausses" : "sera comptée fausse"}. Rendre la copie ?` : "Rendre la copie et voir ta note ?", "Rendre la copie", () => terminer()) };
  };
  const aller = i => { if (i < 0 || i >= S.qs.length) return; S.i = i; sauver(); dessiner(); if (innerWidth <= 1000) scrollTo(0, 0) };
  const repondre = k => { const q = S.qs[S.i]; if (q.vu) return; q.c = q.c === k ? null : k; sauver(); dessiner(); $(`[data-k="${k}"]`).focus({ preventScroll: true }) };
  onkeydown = e => { if (!$(".seance") || $("#dlg").open || e.ctrlKey || e.metaKey || e.altKey) return; const k = L.indexOf(e.key.toUpperCase()); if (e.key.length === 1 && k >= 0) repondre(k); else if (e.key === "ArrowRight") aller(S.i + 1); else if (e.key === "ArrowLeft") aller(S.i - 1) };
  dessiner();
}

/* ---- correction et mémoire des erreurs ---- */
function terminer(temps) {
  clearInterval(tic); if ($("#dlg").open) $("#dlg").close();
  const S = db.cur, t = Date.now(), res = {}; let ok = 0;
  for (const q of S.qs) {
    const j = q.c === q.a; ok += j; res[q.id] = (res[q.id] ?? true) && j;
    const s = db.stat[q.ch] || (db.stat[q.ch] = [0, 0]); s[0] += j; s[1]++;
  }
  for (const id in res) { // une erreur : 3 retours à venir ; un retour réussi : un de moins
    if (!res[id]) db.err[id] = { r: REPETER, t };
    else if (db.err[id]) { db.err[id].r--; db.err[id].t = t; if (db.err[id].r <= 0) delete db.err[id] }
  }
  db.hist.push({ d: t, mode: S.mode, ok, n: S.qs.length }); if (db.hist.length > 100) db.hist.shift();
  db.cur = null; sauver(); resultats(S, ok, temps, t);
}
function resultats(S, ok, temps, t) {
  const par = {}; for (const q of S.qs) { const p = par[CH[q.ch].m] || (par[CH[q.ch].m] = [0, 0]); p[0] += q.c === q.a; p[1]++ }
  const faux = new Set(S.qs.filter(q => q.c !== q.a).map(q => q.id)).size;
  app.innerHTML = `<h1>${temps ? "Temps écoulé, copie ramassée" : "Copie corrigée"}</h1><div class="res"><div><div class="note">${note(ok, S.qs.length)}<small>/20</small></div><p class="doux">${ok} sur ${S.qs.length} en ${hms(Math.min(S.mode === "blanc" ? DUREE : 1e9, (t - S.t0) / 1000))}</p></div>
  <div>${Object.entries(par).map(([m, [a, b]]) => `<div class="jauge"><span>${MATIERES[m].nom}</span><div><i style="width:${100 * a / b}%"></i></div><b>${note(a, b)}/20</b></div>`).join("")}</div></div>
  <p class="doux" style="margin-top:12px">Chaque question compte autant ; le barème officiel peut pondérer les questions.</p>
  <div class="bande"><div><h2>${faux ? `${pl(faux, "notion")} à retravailler` : "Aucune erreur"}</h2><p>${faux ? `Elles reviendront ${REPETER} fois, avec des variantes, dans tes prochaines séances sur ces chapitres.` : "Rien de nouveau à revoir."}</p></div><button class="fort" id="acc">Nouvelle séance</button></div>
  <section><h2>Correction détaillée</h2>${S.qs.map((q, i) => `<details><summary><b style="color:var(--${q.c === q.a ? "ok" : "enc"})">${q.c === q.a ? "Juste" : q.c === null ? "Vide" : "Faux"}</b><span>${i + 1}. ${q.q} ${origine(q)}</span></summary><div class="in">${options(q, 1, 0)}<p>${q.e}</p></div></details>`).join("")}</section>`;
  $("#acc").onclick = () => { accueil(); scrollTo(0, 0) }; scrollTo(0, 0);
}
db.cur && db.cur.mode === "blanc" && !reste() ? terminer(true) : db.cur ? seance() : accueil();
}
