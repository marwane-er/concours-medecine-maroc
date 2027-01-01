{
const CLE = "concours-med-1", DUREE = 7200, REPETER = 3, CIBLE = 38, L = "ABCDE", VERSION = 4;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $("#app");
let db = { err: {}, vus: {}, hist: [], stat: {}, cur: null, sel: [], mode: "blanc", jours: {}, heure: "18:00" };
try { Object.assign(db, JSON.parse(localStorage.getItem(CLE)) || {}) } catch {}
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(db)) } catch {} };
const CH = {}; for (const m in MATIERES) for (const c in MATIERES[m].ch) CH[c] = { m, nom: MATIERES[m].ch[c] };
const MATS = Object.keys(MATIERES), PROG = Object.keys(CH).filter(c => !HORS.includes(c));
const FAM = Object.fromEntries(FAMILLES.map(f => [f.id, f]));
const jour = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` };
for (const id in db.err) if (!FAM[id]) delete db.err[id];
if (!(db.v >= 3)) { // passage à la nouvelle version : aucun chapitre coché d'office, calendrier rempli avec l'historique
  if (db.sel && db.sel.length >= PROG.length) db.sel = [];
  for (const h of db.hist) if (h.mode === "blanc" && h.n >= 40) { const k = jour(h.d); db.jours[k] = Math.max(db.jours[k] || 0, sur40(h)) }
  db.debut = Object.keys(db.jours).sort()[0] || jour();
}
db.sel = (db.sel || []).filter(c => CH[c]);
const mix = t => hasard(Math.random() * 2 ** 32).mix(t);
const pl = (n, s) => `${n} ${n > 1 ? s.split(" ").map(x => x + "s").join(" ") : s}`;
const empreinte = s => { let h = 0; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h };
const cle = (f, q) => f.annale || f.aff ? q.q + q.o.join() : q.q; // deux questions d'annales peuvent partager le même énoncé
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
const TOTAL = 56;
// Ce qui rend une question unique dans un sujet : l'énoncé, et la bonne réponse quand plusieurs questions partagent le même énoncé
const signe = (f, q) => f.aff || f.annale && !q.src.startsWith("Même thème") ? q.q + "|" + q.o[q.a] : q.q;
// Variante jamais vue si possible (les 60 dernières de chaque notion sont mémorisées)
function variante(f, deja) {
  const vus = db.vus[f.id] || (db.vus[f.id] = []); let q, secours;
  for (let i = 0; i < 90; i++) {
    const g = f.annale || f.n ? vus.length + i : Math.floor(Math.random() * 1e6); q = { ...fabriquer(f, g), g };
    if (deja.has(signe(f, q))) continue;
    secours = f.annale && secours || q; if (!vus.includes(empreinte(cle(f, q)))) break;
  }
  if (!secours && f.annale) { q = { ...fabriquer(f, 0), g: 0 }; if (!deja.has(signe(f, q))) secours = q } // l'énoncé d'origine, en dernier recours
  q = secours; if (!q) return null;
  deja.add(signe(f, q)); vus.push(empreinte(cle(f, q))); if (vus.length > 60) vus.shift();
  return q;
}
const dues = chs => Object.entries(db.err).filter(([id]) => !chs || chs.includes(FAM[id].ch)).sort((a, b) => a[1].t - b[1].t).map(x => x[0]);
const ranger = qs => qs.sort((a, b) => MATS.indexOf(CH[a.ch].m) - MATS.indexOf(CH[b.ch].m));
// Programme complet : 14 questions par matière, comme au concours. Sinon : autant de questions pour chaque chapitre choisi.
const concours = chs => PROG.every(c => chs.includes(c));
function composer(chs, n = TOTAL) {
  const deja = new Set(), qs = [], pris = {}, cpt = {}, files = {}, passes = {}, parts = mix(concours(chs) ? MATS.map(m => chs.filter(c => CH[c].m === m)) : chs.map(c => [c]));
  chs.forEach(c => { cpt[c] = 0; passes[c] = 0 });
  const prendre = (f, plus) => { const q = variante(f, deja); if (q) { qs.push({ ...q, ...plus }); cpt[f.ch]++ } return q };
  const tirer = c => { // annales jamais vues, puis tout le reste ; on repasse sur les notions avec d'autres variantes tant qu'il le faut
    for (; passes[c] < 60; passes[c]++) {
      if (!files[c] || !files[c].length) {
        const t = mix(FAMILLES.filter(f => f.ch === c && (passes[c] || !pris[f.id]))), neuf = f => f.annale && !(db.vus[f.id] || []).length;
        files[c] = passes[c] ? t : [...t.filter(neuf), ...t.filter(f => !neuf(f))];
      }
      while (files[c].length) if (prendre(files[c].shift())) return true;
    }
    return false;
  };
  const places = p => p.reduce((a, c) => a + cpt[c], 0), remplir = (p, but) => { const ok = new Set(p); while (places(p) < but && ok.size) { const c = mix([...ok]).sort((a, b) => cpt[a] - cpt[b])[0]; if (!tirer(c)) ok.delete(c) } };
  parts.forEach((p, i) => { // 1. les erreurs à revoir, dans la limite de la part  2. le reste
    const but = Math.floor(n / parts.length) + (i < n % parts.length ? 1 : 0);
    for (const id of dues(p)) if (places(p) < but && prendre(FAM[id], { retour: 1 })) pris[id] = 1;
    remplir(p, but);
  });
  if (qs.length < n) remplir(chs, n);
  return ranger(qs);
}
function ouvrir(mode, qs, plus = {}) {
  if (!qs.length) return;
  db.cur = { mode, qs: qs.map(q => ({ ...q, c: null, vu: 0 })), i: 0, t0: Date.now(), ...plus }; sauver(); scrollTo(0, 0); seance();
}
const debut = f => db.cur ? confirmer("La séance en cours sera abandonnée, sans être notée.", "Abandonner et commencer", f) : f();
const complet = () => debut(() => ouvrir("blanc", composer(PROG), { nom: "Sujet complet" }));
const annale = id => debut(() => ouvrir("blanc", ranger(SUJETS[id].ids.map(x => { const q = { ...fabriquer(FAM[x], 0), g: 0 }, v = db.vus[x] || (db.vus[x] = []), h = empreinte(cle(FAM[x], q)); if (!v.includes(h)) v.push(h); return q })), { nom: SUJETS[id].nom, reel: 1 }));

/* ---- copies : chaque question est notée « notion.graine.réponse.contrôle » et recréée à l'identique ---- */
const controle = (f, q) => ((empreinte(cle(f, q)) >>> 0) % 46656).toString(36);
const coder = qs => qs.filter(q => q.g !== undefined).map(q => [q.id, q.g.toString(36), q.c === null ? "_" : q.c < 0 ? "x" : L[q.c], controle(FAM[q.id], q)].join(".")).join("~");
function decoder(c) { // ne lit que des identifiants connus : rien d'autre ne vient du lien
  return String(c || "").split("~").slice(0, 80).map(x => {
    const [id, g, r, k] = x.split("."), f = Object.hasOwn(FAM, id) && FAM[id], n = parseInt(g, 36); if (!f || !(n >= 0 && n < 1e7)) return null;
    const q = { ...fabriquer(f, n), g: n }, a = L.indexOf(r); return controle(f, q) === k ? { ...q, c: r === "x" ? -1 : r.length === 1 && a >= 0 && a < q.o.length ? a : null, vu: 1 } : null;
  }).filter(Boolean);
}
const graine = (f, ok) => { for (let g = 0; g < (f.annale || f.n ? 80 : 20000); g++) { const q = { ...fabriquer(f, g), g }; if (ok(q)) return q } };
if (db.v < 4 || !db.v) { // anciennes copies : seules les erreurs, ou l'annale entière, peuvent être retrouvées
  for (const h of db.hist) {
    if (h.c) continue;
    const rate = id => db.err[id] && db.err[id].t === h.d && db.err[id].r === REPETER, S0 = Object.values(SUJETS).find(s => s.nom === h.nom && s.ids.length === h.n), S = S0 && S0.ids.filter(rate).length === h.n - h.ok && S0;
    const qs = S ? S.ids.map(id => { const q = { ...fabriquer(FAM[id], 0), g: 0 }; return { ...q, c: rate(id) ? -1 : q.a } })
      : Object.keys(db.err).filter(rate).map(id => { const v = (db.vus[id] || []).slice(-1)[0], q = graine(FAM[id], q => empreinte(cle(FAM[id], q)) === v); return q && { ...q, c: -1 } }).filter(Boolean);
    if (qs.length) { h.c = coder(ranger(qs)); if (S) h.reel = 1; else if (qs.length < h.n) h.part = 1 }
  }
  if (db.cur) db.cur.qs = db.cur.qs.map(q => q.g !== undefined ? q : { ...q, g: (graine(FAM[q.id], x => x.q === q.q && x.o.join() === q.o.join()) || {}).g });
  db.v = VERSION;
}
db.recues = db.recues || [];
const echap = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let vues = []; // copies du compte ouvert dans la page Admin
const titre = h => echap(h.nom || "Sujet sur mesure"), trouver = k => k[0] === "a" ? vues.find(h => "a" + h.d === k) : k[0] === "r" ? db.recues.find(h => "r" + h.d === k) : db.hist.find(h => String(h.d) === k);
const flux = async (o, T) => new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new T("deflate-raw"))).arrayBuffer());
const paquet = (h, p) => ({ p, d: h.d, nom: h.nom, mode: h.mode, ok: h.ok, n: h.n, s: sur40(h), reel: h.reel, part: h.part, dur: h.dur, c: h.c });
async function lien(h, p) {
  const o = await flux(JSON.stringify(paquet(h, p)), CompressionStream);
  return location.origin + location.pathname + "#recu=" + btoa(String.fromCharCode(...o)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function propre(o) { // copie venue d'ailleurs : chaque champ est borné, les questions sont recréées d'ici
  const nb = (x, max) => Math.min(max, Math.max(0, Number(x) || 0)), qs = decoder(o.c); if (!qs.length) return null;
  return { p: String(o.p || "Ami").slice(0, 30), d: Math.floor(nb(o.d, 8e15)), nom: o.nom ? String(o.nom).slice(0, 60) : undefined, mode: o.mode === "blanc" ? "blanc" : "libre", ok: nb(o.ok, 80), n: nb(o.n, 80), s: nb(o.s, 40), dur: nb(o.dur, 1e6), c: coder(qs), ...(o.reel ? { reel: 1 } : {}), ...(o.part ? { part: 1 } : {}) };
}
async function recevoir(t) {
  try {
    const b = Uint8Array.from(atob(t.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0)), o = JSON.parse(new TextDecoder().decode(await flux(b, DecompressionStream)));
    const h = propre(o); if (!h) throw 0;
    db.recues = [...db.recues.filter(x => x.d !== h.d), h].slice(-200); sauver(); history.replaceState(null, "", "#copies/r" + h.d); page();
  } catch { history.replaceState(null, "", "#copies"); page(); app.insertAdjacentHTML("afterbegin", `<p class="rouge"><b>Ce lien de copie est incomplet. Demande à le recevoir à nouveau.</b></p>`) }
}
/* ---- synchronisation : chaque copie rendue part vers le groupe, celles des autres arrivent ici ---- */
const groupe = () => db.groupe && db.base && db.nom, SCRIPT = "https://script.google.com/macros/s/";
let enCours = null, etatSync = "";
const synchro = () => enCours || (enCours = Promise.all([echanger(), echangerCompte()]).finally(() => enCours = null));
async function echanger() {
  if (!groupe()) return;
  const G = db.groupe, P = db.nom, lot = db.hist.filter(h => h.c && h.env !== G).slice(0, 100);
  try {
    const r = await fetch(SCRIPT + db.base + "/exec", { method: "POST", body: JSON.stringify({ code: G, prenom: P, copies: lot.map(h => paquet(h, P)) }) });
    if (!r.ok) throw 0; const t = await r.json(); if (!Array.isArray(t)) throw 0; lot.forEach(h => h.env = G);
    const miens = new Set(db.hist.map(h => h.d)), vues = new Map(db.recues.map(h => [h.d, h]));
    for (const o of t) { if (miens.has(o.d)) continue; const h = propre(o); if (!h) continue; vues.set(h.d, h);
      if (h.p === P && h.mode === "blanc" && h.n >= 40 && decoder(h.c).filter(q => q.c !== null).length >= h.n / 2) { const k = jour(h.d); db.jours[k] = Math.max(db.jours[k] ?? 0, h.s) } } // mon sujet fait sur un autre appareil
    db.recues = [...vues.values()].sort((a, b) => a.d - b.d).slice(-500); etatSync = "ok"; sauver();
    if (db.hist.some(h => h.c && h.env !== G)) setTimeout(synchro, 500);
  } catch { etatSync = "echec" }
  const k = location.hash.slice(1); if ($("#haut nav") && !$("dialog[open]") && ["copies", "calendrier"].includes(k)) page();
}
/* ---- compte : code reçu par mail, puis l'appareil reste connecté ---- */
const BASE = "AKfycbzblWaY07fmolf-peasBpjGl_B6LNHKZnpC_hWewUYNPLNrjhT1UGSgViUnpBPMCBwTng";
let comptes = false; try { comptes = localStorage.getItem("concours-comptes") === "1" } catch {}
const appel = async o => { try { const r = await fetch(SCRIPT + BASE + "/exec", { method: "POST", body: JSON.stringify(db.compte ? { jeton: db.compte.jeton, ...o } : o) }); if (!r.ok) throw 0; return await r.json() } catch { return { erreur: "reseau" } } };
const ERREURS = { mail: "Cette adresse mail n'est pas valable.", attends: "Trop de codes demandés. Réessaie dans une heure.", plein: "Trop d'inscriptions aujourd'hui, réessaie demain.", code: "Ce code n'est pas le bon.", expire: "Ce code n'est plus valable. Demande-en un nouveau.", session: "Ta session a expiré. Reconnecte-toi.", interdit: "Cette page est réservée à l'administrateur." };
const erreur = r => ERREURS[r.erreur] || "Connexion impossible. Vérifie ton réseau et réessaie.";
const ferme = () => comptes && !db.compte && db.sans !== jour(); // il faut se connecter pour continuer
function vider() { const g = { heure: db.heure, mode: db.mode, v: VERSION }; db = { err: {}, vus: {}, hist: [], stat: {}, cur: null, sel: [], jours: {}, recues: [], debut: jour(), ...g }; sauver() }
async function echangerCompte() {
  const C = db.compte; if (!C) return;
  const lot = db.hist.filter(h => h.c && h.compte !== C.email).slice(0, 100), premier = !db.lie, avant = db.et || 0;
  const r = await appel({ action: "synchro", prenom: C.prenom, copies: lot.map(h => paquet(h)), ds: db.hist.map(h => h.d), etat: premier ? null : { t: avant, err: db.err, debut: db.debut } });
  if (db.compte !== C) return;
  if (r.erreur === "session") { delete db.compte; sauver(); if (!db.cur) page(); return }
  if (!Array.isArray(r.copies)) { etatSync = "echec"; return }
  lot.forEach(h => h.compte = C.email); C.admin = r.admin === true; C.prenom = C.prenom || r.prenom;
  const miens = new Set(db.hist.map(h => h.d));
  for (const o of r.copies) {
    const h = propre(o); if (!h || miens.has(h.d)) continue; delete h.p; h.compte = C.email; db.hist.push(h); miens.add(h.d); const qs = decoder(h.c);
    for (const q of qs) { const v = db.vus[q.id] || (db.vus[q.id] = []), e = empreinte(cle(FAM[q.id], q)); if (!v.includes(e)) v.push(e) }
    if (h.mode === "blanc" && h.n >= 40 && (h.part || qs.filter(q => q.c !== null).length >= h.n / 2)) { const k = jour(h.d - (h.dur || 0) * 1000); db.jours[k] = Math.max(db.jours[k] ?? 0, h.s); if (k < db.debut) db.debut = k }
  }
  db.hist.sort((a, b) => a.d - b.d); db.recues = db.recues.filter(h => !miens.has(h.d));
  const e = r.etat; if (e && typeof e.err === "object" && (premier || e.t > (db.et || 0))) { // erreurs à revoir venues d'un autre appareil
    const err = premier ? { ...db.err } : {}; for (const id in e.err) { const x = e.err[id]; if (Object.hasOwn(FAM, id) && x && x.r > 0 && !(err[id] && err[id].t > x.t)) err[id] = { r: Math.min(REPETER, Math.floor(x.r) || 1), t: Number(x.t) || 0 } }
    db.err = err; db.et = premier ? Date.now() : e.t; if (/^\d{4}-\d\d-\d\d$/.test(e.debut) && e.debut < db.debut) db.debut = e.debut;
  }
  db.lie = 1; db.et = db.et || Date.now(); etatSync = "ok"; sauver();
  if (premier || db.hist.some(h => h.c && h.compte !== C.email)) setTimeout(synchro, 300);
  if ($("#haut nav") && !$("dialog[open]") && !["compte", "admin"].includes(location.hash.slice(1).split("/")[0]) && (r.copies.length || premier)) page();
}
async function verifierComptes() { // le script Google sait-il gérer les comptes ?
  if (comptes || db.compte) return; const r = await appel({ action: "version" }); if (!(r.version >= 2)) return;
  comptes = true; try { localStorage.setItem("concours-comptes", "1") } catch {} if ($("#haut nav") && !$("dialog[open]")) page();
}
function connexion(mail = "", etape = 1) {
  $("#haut").innerHTML = `<nav><b>Concours médecine Maroc</b>${boutonTheme()}</nav>`; document.title = "Concours médecine Maroc";
  app.innerHTML = `<form class="entrer"><h1>${["", "Prépare le concours de médecine", "Entre ton code", "Comment tu t'appelles ?"][etape]}</h1>
  <p>${["", "Annales corrigées, sujets de 56 questions et suivi de tes notes. Connecte-toi ou crée ton compte avec ton mail, sans mot de passe.", `Un code à 6 chiffres vient d'être envoyé à <b>${echap(mail)}</b>. Regarde aussi dans les spams.`, ""][etape]}</p>
  ${etape === 1 ? `<label>Ton mail<input id="champ" type="email" autocomplete="email" maxlength="100" required value="${echap(mail)}"></label>` : etape === 2 ? `<label>Code à 6 chiffres<input id="champ" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,8}" maxlength="8" required></label>` : `<label>Ton prénom<input id="champ" autocomplete="given-name" maxlength="30" required value="${echap(db.nom || "")}"></label>`}
  <p class="rouge" id="pb" role="alert"></p><button class="fort">${["", "Recevoir mon code", "Me connecter", "Commencer"][etape]}</button>
  ${etape === 2 ? `<button type="button" class="lien" id="retour">Changer de mail ou renvoyer un code</button>` : ""}<button type="button" class="lien" id="sans" hidden>Continuer sans compte aujourd'hui</button>
  ${etape === 1 ? `<p class="doux">Tu resteras connecté sur cet appareil. L'administrateur du site peut voir ton mail, tes sujets et tes notes.</p>` : ""}</form>`;
  const f = $(".entrer"), b = f.querySelector(".fort"); $("#champ").focus();
  if ($("#retour")) $("#retour").onclick = () => connexion(mail);
  $("#sans").onclick = () => { db.sans = jour(); sauver(); page() };
  f.onsubmit = async ev => {
    ev.preventDefault(); const v = $("#champ").value.trim(); if (!v) return;
    if (etape === 3) { db.compte.prenom = v; sauver(); page(); synchro(); return }
    b.disabled = true; $("#pb").textContent = ""; const t = b.textContent; b.textContent = "Un instant…"; const m = etape === 1 ? v.toLowerCase() : mail;
    const r = await appel(etape === 1 ? { action: "demander", email: m } : { action: "verifier", email: m, pin: v.replace(/\s/g, "") });
    if (!f.isConnected) return;
    if (r.erreur) { b.disabled = false; b.textContent = t; $("#pb").textContent = erreur(r); $("#sans").hidden = !!ERREURS[r.erreur] && r.erreur !== "plein"; return }
    if (etape === 1) return connexion(m, 2);
    if (db.proprio && db.proprio !== r.email) vider(); // un autre élève utilisait cet appareil
    db.proprio = r.email; db.lie = 0; db.compte = { jeton: r.jeton, email: r.email, prenom: r.prenom || "", admin: r.admin === true }; sauver();
    if (!r.prenom) return connexion(m, 3); page(); synchro();
  };
}
function compte() {
  const C = db.compte; if (!C) return connexion();
  app.innerHTML = `<h1>Mon compte</h1><p>${echap(C.email)}</p><label class="champ">Ton prénom<input id="pr" maxlength="30" autocomplete="given-name" value="${echap(C.prenom)}"></label>
  <p class="doux">Tu restes connecté sur cet appareil. Tes copies, tes notes et tes erreurs à revoir te suivent sur tous tes appareils. L'administrateur du site peut voir ton mail, tes sujets et tes notes.</p>
  <div class="row"><button id="sortir">Me déconnecter</button><button class="lien" id="suppr">Supprimer mon compte</button></div><p class="rouge" id="pb" role="alert"></p>`;
  $("#pr").onchange = e => { const p = e.target.value.trim(); if (p) { C.prenom = p; sauver(); synchro() } };
  const partir = async a => { const r = await appel({ action: a }); if (r.erreur && r.erreur !== "session") { $("#pb").textContent = erreur(r); return } vider(); accueil() };
  $("#sortir").onclick = async () => {
    await synchro(); const k = db.hist.filter(h => h.c && h.compte !== C.email).length; if (!db.compte) return accueil();
    confirmer(`${k ? `Attention : ${pl(k, "copie")} pas encore envoyée${k > 1 ? "s" : ""} sur ton compte. ` : ""}${db.cur ? "La séance en cours sera perdue. " : ""}Tes sujets seront retirés de cet appareil ; tu les retrouveras en te reconnectant.`, "Me déconnecter", () => partir("sortir"));
  };
  $("#suppr").onclick = () => confirmer("Ton compte, tes copies et tes notes seront effacés définitivement, sur tous tes appareils.", "Supprimer définitivement", () => partir("supprimer"));
}
async function administration(id, d) {
  if (!db.compte || !db.compte.admin) { app.innerHTML = `<p>${ERREURS.interdit}</p>`; return }
  const ici = location.hash, k = "a" + d; if (d && trouver(k)) return resultats(trouver(k), k);
  app.innerHTML = `<h1>Élèves</h1><p class="doux">Chargement…</p>`; const r = await appel(id ? { action: "voir", id } : { action: "tous" }); if (location.hash !== ici || !$("#haut nav")) return;
  if (r.erreur) { app.innerHTML = `<h1>Élèves</h1><p class="rouge">${r.erreur === "inconnu" ? "Ce compte n'existe plus." : erreur(r)}</p>`; return }
  if (!id) {
    const t = r.comptes.sort((a, b) => b.d - a.d || b.vu - a.vu);
    app.innerHTML = `<h1>${pl(t.length, "élève")}</h1><p class="doux">${t.filter(c => c.fait).length} sur ${t.length} ont fait leur sujet aujourd'hui.</p><ul class="copies eleves">${t.map(c => `<li><div><a href="#admin/${echap(c.id)}">${echap(c.prenom || c.email)}</a><small>${echap(c.email)}</small></div><div>${c.n ? `<b>${dec(+c.s)}/40</b><small>${date(c.d)}</small>` : "<small>Aucun sujet rendu</small>"}</div><div>${c.n ? `${pl(c.n, "sujet")}<small>moyenne ${dec(+c.moy)}/40</small>` : ""}</div><span class="${c.fait ? "vert" : "rouge"}">${c.fait ? "✓ Fait aujourd'hui" : "Pas fait aujourd'hui"}</span></li>`).join("")}</ul>`; return;
  }
  vues = r.copies.map(propre).filter(Boolean).map(h => ({ ...h, p: r.prenom || r.email }));
  if (d && trouver(k)) return resultats(trouver(k), k);
  app.innerHTML = `<p><a href="#admin">‹ Tous les élèves</a></p><h1>${echap(r.prenom || r.email)}</h1><p class="doux">${echap(r.email)}</p>${vues.length ? listeCopies(vues, "a", "admin/" + id + "/") : "<p>Aucun sujet rendu pour l'instant.</p>"}`; actions();
}
function listeCopies(t, pre, url) {
  return `<ul class="copies">${[...t].sort((a, b) => b.d - a.d).map(h => { const r = pre ?? (db.recues.includes(h) ? "r" : ""), k = r + h.d; return `<li><div>${h.c ? `<a href="#${url || "copies/" + r}${h.d}">${titre(h)}</a>` : `<b>${titre(h)}</b>`}<small>${date(h.d)}${h.part ? ", erreurs seulement" : ""}</small></div><b>${dec(sur40(h))}/40</b><div class="row">${h.c ? `<button data-pdf="${k}:0">Sujet PDF</button><button data-pdf="${k}:1">Corrigé PDF</button>` : ""}</div></li>` }).join("")}</ul>`;
}
function rejoindre(code) {
  history.replaceState(null, "", "#copies"); page(); const [, secret, base] = code.match(/^([0-9a-f]{32})\.([\w-]{20,200})$/) || []; if (!base) return;
  const D = $("#env"); D.innerHTML = `<h2>Partager mes copies</h2><p class="doux">Tes sujets rendus arriveront tout seuls chez les personnes qui ont ce lien, et les leurs chez toi.</p><label>Ton prénom<input id="env-p" maxlength="30" autocomplete="given-name" value="${echap(db.nom || "")}"></label><div class="row"><button id="env-x">Annuler</button><button class="fort" id="env-ok">Activer</button></div>`;
  $("#env-x").onclick = () => D.close();
  $("#env-ok").onclick = () => { const p = $("#env-p").value.trim(); if (!p) return $("#env-p").focus(); db.nom = p; db.groupe = secret; db.base = base; sauver(); D.close(); synchro() };
  D.showModal();
}
function envoyer(h) {
  const D = $("#env"), txt = () => `${h.nom || "Sujet de médecine"} : ${dec(sur40(h))}/40. Ma copie corrigée : `;
  D.innerHTML = `<h2>Envoyer cette copie</h2><p class="doux">La personne qui ouvre le lien voit la note, les réponses et les corrections.</p><label>Ton prénom<input id="env-p" maxlength="30" autocomplete="given-name" value="${echap(db.nom || "")}"></label><div class="row"><button id="env-x">Fermer</button><button id="env-c">Copier le lien</button><a class="btn fort" id="env-w" target="_blank" rel="noopener">WhatsApp</a></div>`;
  let u = ""; const maj = async () => { db.nom = $("#env-p").value.trim(); sauver(); u = await lien(h, db.nom || "Ami"); $("#env-w").href = "https://wa.me/?text=" + encodeURIComponent(txt() + u) };
  $("#env-p").oninput = maj; $("#env-x").onclick = () => D.close(); maj(); D.showModal();
  $("#env-c").onclick = async () => { try { await navigator.clipboard.writeText(u); $("#env-c").textContent = "Lien copié" } catch { prompt("Copie ce lien :", u) } };
}
async function pdf(h, corrige) { // mise en page d'impression, à enregistrer en PDF
  const S = { qs: decoder(h.c), reel: h.reel }, w = poids(S), d = new Date(h.d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); let m = "";
  $("#impr").innerHTML = `<h1>${titre(h)}</h1><p>${corrige ? `Corrigé. ${h.p ? echap(h.p) + ", " : ""}${d}, note ${dec(sur40(h))}/40` : `Sujet du ${d}. ${S.qs.length} questions, une seule bonne réponse par question`}${h.part ? ". Questions ratées seulement" : ""}</p>` + S.qs.map((q, i) => {
    const M = CH[q.ch].m, t = M === m ? "" : `<h2>${MATIERES[m = M].nom}</h2>`, c = q.c === q.a ? "Juste" : q.c === null ? "Sans réponse" : q.c < 0 ? "Faux" : `Faux, réponse donnée : ${L[q.c]}`;
    return `${t}<article><div class="bloc"><p><b>${i + 1}.</b> ${q.q} <small>(${h.part ? "" : dec(w(q), 2) + " pt, "}${echap(q.src)})</small></p>${figures(q)}<ol>${q.o.map((o, k) => `<li class="${corrige && k === q.a ? "b" : ""}"><b>${L[k]}</b> ${o}</li>`).join("")}</ol></div>${corrige ? `<p><b>Réponse ${L[q.a]}.</b> ${c}.</p>${correction(q)}` : ""}</article>`;
  }).join("");
  await Promise.all($$("#impr img").map(i => i.decode().catch(() => {})));
  const t = document.title; document.title = `${corrige ? "Corrigé" : "Sujet"} ${h.nom || "médecine"} ${jour(h.d)}`; window.print(); setTimeout(() => document.title = t, 1500);
}
function actions(h) { $$("[data-pdf]").forEach(b => b.onclick = () => { const [k, c] = b.dataset.pdf.split(":"); pdf(h || trouver(k), c === "1") }) }
function copies(k) {
  const h = k && trouver(k); if (h && h.c) return resultats(h, k);
  const liste = t => listeCopies(t), ailleurs = groupe() ? db.recues.filter(h => h.p === db.nom) : [], noms = [...new Set(db.recues.filter(h => !ailleurs.includes(h)).map(h => h.p))];
  app.innerHTML = `<h1>${noms.length ? "Mes copies" : "Copies"}</h1>${db.hist.length + ailleurs.length ? liste([...db.hist, ...ailleurs]) : `<p>Rends un premier sujet : il apparaîtra ici avec son corrigé.</p>`}${noms.map(p => `<section><h2>Copies de ${echap(p)}</h2>${liste(db.recues.filter(h => h.p === p))}</section>`).join("")}
  ${groupe() ? `<p class="doux haut">${etatSync === "echec" ? "Synchronisation impossible pour l'instant. Nouvel essai à la prochaine ouverture." : `Copies partagées automatiquement, sous le prénom ${echap(db.nom)}.`} <button class="lien" id="inviter">Copier le lien privé du groupe</button></p>` : db.compte ? `<p class="doux haut">${etatSync === "echec" ? "Enregistrement en ligne impossible pour l'instant. Nouvel essai à la prochaine ouverture." : "Tes copies sont enregistrées sur ton compte."}</p>` : `<p class="doux haut">Chaque appareil garde ses propres copies. Pour montrer la tienne à quelqu'un, ouvre-la puis touche « Envoyer ».</p>`}`;
  actions(); if ($("#inviter")) $("#inviter").onclick = async () => { const u = location.origin + location.pathname + "#groupe=" + db.groupe + "." + db.base; try { await navigator.clipboard.writeText(u); $("#inviter").textContent = "Lien copié" } catch { prompt("Copie ce lien :", u) } };
}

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
  ${db.hist.length ? `<p class="haut"><a href="#copies">Voir mes copies et corrigés</a></p>` : ""}</div></div>`;
  const bouge = d => { mois = jour(new Date(A, M0 - 1 + d, 1, 12)).slice(0, 7); calendrier() };
  $("#avant").onclick = () => bouge(-1); $("#apres").onclick = () => bouge(1); $("#ics").onclick = ics;
  $("#heure").onchange = e => { if (e.target.value) { db.heure = e.target.value; delete db.notif; sauver() } };
  if ($("#notif")) $("#notif").onclick = () => Notification.requestPermission().then(() => { calendrier(); notifier() });
}

/* ---- le concours en chiffres ---- */
function chiffres() {
  const src = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  app.innerHTML = `<div class="top"><p>Pour entrer en médecine à Tanger, vise le</p><h1>top 450</h1><p>sur environ 5 400 candidats convoqués à l'écrit</p>
  <div class="douze" role="img" aria-label="Une place pour douze candidats">${"<i></i>".repeat(12)}</div><p><b>1 candidat sur 12</b> est pris.</p></div>
  <p class="doux">Même proportion dans tout le Maroc en 2022 : 48 079 candidats pour 4 129 places.</p>
  <details class="sobre"><summary>Barème et sources</summary><p>56 QCM en 2 h, 14 par matière, coefficients égaux. Une réponse fausse vaut 0 : coche toujours une réponse. L'admission se fait au classement : 38/40 est ton objectif, pas un seuil officiel.</p>
  <p>5 431 convoqués à Tanger en 2025, toutes filières (${src("https://fmpt.ac.ma/website/wp-content/uploads/2025/07/LISTE-DES-CANDIDATS-PRESELECTIONNEES-POUR-LE-CONCOURS-COMMUN-DACCES-AUX-FILIERES-DE-MEDECINE-PHARMACIE-ET-MEDECINE-DENTAIRE-2025-2026.pdf", "liste de la faculté")}). 450 places de médecine en 2026 (${src("https://borjalaailm.com/liste-attente-medecine/", "places par ville")}). Maroc 2022 : ${src("https://fr.le360.ma/politique/triche-au-concours-de-medecine-miraoui-promet-un-durcissement-des-sanctions-264843/", "Le360")}.</p></details>`;
}

/* ---- s'entraîner ---- */
function entrainement() {
  const d = dues(), n = manques(), ok = fait(), c = db.cur;
  app.innerHTML = `<div class="jour ${ok && !c ? "ok" : ""}"><div><h1>${c ? "Séance en cours" : ok ? "Sujet du jour fait" : "Sujet du jour à faire"}</h1><p>${c ? `${c.qs.filter(q => q.c !== null).length} réponses sur ${c.qs.length}${c.mode === "blanc" ? `, il reste ${hms(reste())}` : ""}` : ok ? `${dec(db.jours[jour()])}/40, objectif ${CIBLE}/40${serie() > 1 ? `, ${serie()} jours de suite` : ""}` : `56 questions, 2 h, objectif ${CIBLE}/40${n ? `. ${pl(n, "jour manqué")}` : ""}`}</p></div>${c ? `<button id="reprendre">Reprendre</button>` : `<button data-complet>${ok ? "En refaire un" : "Commencer"}</button>`}</div>
  <section><div class="tb"><h2>Choisir mes chapitres</h2><div class="row"><button id="tout">Tout choisir</button><button id="rien">Tout enlever</button></div></div>
  ${MATS.map(m => `<div class="mat"><button class="mt" role="checkbox" data-m="${m}"><i></i><span>${MATIERES[m].nom}<small></small></span></button><div class="puces">${Object.entries(MATIERES[m].ch).map(([c, nom]) => `<button class="ch" data-c="${c}">${nom}</button>`).join("")}</div></div>`).join("")}
  <div class="barre"><p id="choisis" aria-live="polite"></p>
    <label class="filtre"><input type="checkbox" id="chr" ${db.mode === "blanc" ? "checked" : ""}> Chrono 2 h</label>
    <button class="fort" id="go">Commencer</button></div></section>
  ${d.length ? `<section class="ligne"><h2>Mes erreurs</h2><button id="revoir">Revoir ${pl(d.length, "question")}</button></section>` : ""}
  <section class="ligne"><h2>Annales entières</h2><div class="puces">${Object.entries(SUJETS).filter(([, s]) => s.ids.length > 20).map(([id, s]) => { const h = db.hist.filter(h => h.nom === s.nom).slice(-1)[0]; return `<button data-a="${id}">${s.nom}${h ? ` <small>${dec(sur40(h))}/40</small>` : ""}</button>` }).join("")}</div></section>
  <details class="sobre"><summary>D'où viennent les questions ?</summary><p>À côté de chaque question : le nom de l'annale si l'énoncé est recopié, « Inspirée de » si les données changent, « Même thème que » pour une autre question sur la même notion. Les corrections sont rédigées pour ce site, ce ne sont pas des corrigés officiels.</p><p>Questions retirées des annales : ${Object.values(SUJETS).filter(s => s.ecartees).map(s => `${s.nom}, ${s.ecartees}`).join(" ; ")}.</p></details>`;
  const maj = () => {
    $$(".ch").forEach(b => { const v = db.sel.includes(b.dataset.c); b.classList.toggle("oui", v); b.setAttribute("aria-pressed", v) });
    $$(".mt").forEach(b => { const t = Object.keys(MATIERES[b.dataset.m].ch), k = t.filter(c => db.sel.includes(c)).length; b.setAttribute("aria-checked", k === t.length ? "true" : k ? "mixed" : "false"); b.querySelector("small").textContent = k ? `${k} sur ${t.length}` : "Tout choisir" });
    const k = db.sel.length, part = Math.floor(TOTAL / k), reste = TOTAL % k;
    $("#go").disabled = $("#rien").disabled = !k; $("#tout").disabled = k === Object.keys(CH).length;
    $("#choisis").innerHTML = k ? `<b>${TOTAL} questions, ${pl(k, "chapitre")}</b><span class="doux">${concours(db.sel) ? "14 par matière, comme au concours" : k === 1 ? "Toutes sur ce chapitre" : `${reste ? `${part} ou ${part + 1}` : part} par chapitre`}</span>` : `<span class="doux">Touche une matière entière ou des chapitres</span>`; sauver();
  };
  $$(".ch").forEach(b => b.onclick = () => { const c = b.dataset.c; db.sel = db.sel.includes(c) ? db.sel.filter(x => x !== c) : [...db.sel, c]; maj() });
  $$("[data-m]").forEach(b => b.onclick = () => { const t = Object.keys(MATIERES[b.dataset.m].ch), v = t.every(c => db.sel.includes(c)); db.sel = db.sel.filter(c => !t.includes(c)); if (!v) db.sel.push(...t); maj() });
  $("#tout").onclick = () => { db.sel = Object.keys(CH); maj() }; $("#rien").onclick = () => { db.sel = []; maj() };
  $("#chr").onchange = e => { db.mode = e.target.checked ? "blanc" : "libre"; maj() };
  $$("[data-a]").forEach(b => b.onclick = () => annale(b.dataset.a));
  $("#go").onclick = () => debut(() => ouvrir(db.mode, composer(db.sel)));
  if (c) $("#reprendre").onclick = seance;
  if (d.length) $("#revoir").onclick = () => debut(() => { const deja = new Set(); ouvrir("libre", ranger(d.slice(0, 56).map(id => variante(FAM[id], deja)).filter(Boolean).map(q => ({ ...q, retour: 1 }))), { nom: "Mes erreurs" }) });
  maj();
}

/* ---- mode clair ou sombre : celui de l'appareil tant qu'on n'a pas choisi ---- */
const sombre = () => (document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "sombre" : "clair")) === "sombre";
const boutonTheme = () => `<button class="theme" aria-label="Passer en mode ${sombre() ? "clair" : "sombre"}">${sombre() ? "☀\uFE0E<span> Clair</span>" : "☾\uFE0E<span> Sombre</span>"}</button>`;
const majTheme = () => $$(".theme").forEach(b => b.outerHTML = boutonTheme());
document.addEventListener("click", e => { if (!e.target.closest(".theme")) return; const t = document.documentElement.dataset.theme = sombre() ? "clair" : "sombre"; try { localStorage.setItem("concours-theme", t) } catch {} majTheme() });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", majTheme);

/* ---- navigation ---- */
const PAGES = { "": ["S'entraîner", entrainement], copies: ["Copies", copies], calendrier: ["Calendrier", calendrier], chiffres: ["Chiffres", chiffres], admin: ["Admin", administration], compte: ["Compte", compte] };
function page() {
  clearInterval(tic); onkeydown = null; const [k, sous, sous2] = location.hash.slice(1).split("/"); if (k.startsWith("recu=")) return recevoir(location.hash.slice(6)); if (k.startsWith("groupe=")) return rejoindre(k.slice(7)); const p = Object.hasOwn(PAGES, k) ? k : ""; if (ferme() && !(k === "copies" && /^r\d/.test(sous))) return connexion();
  $("#haut").innerHTML = `<nav>${Object.entries(PAGES).filter(([h]) => h === "compte" ? 0 : h !== "admin" || db.compte && db.compte.admin).map(([h, [t]]) => `<a href="#${h}" ${h === p ? 'aria-current="page"' : ""}>${t}</a>`).join("")}${p ? alerte() : (alerte(), "")}${boutonTheme()}${db.compte || comptes ? `<a class="moi" href="#compte" aria-label="Mon compte" title="Mon compte">${db.compte ? echap((db.compte.prenom || db.compte.email)[0].toUpperCase()) : "?"}</a>` : ""}</nav>`;
  PAGES[p][1](sous, sous2); $$("[data-complet]").forEach(b => b.onclick = complet);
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
    app.innerHTML = `<div class="tete"><div>${blanc ? `<div class="chrono ${reste() < 600 ? "fin" : ""}" id="chrono" role="timer">${hms(reste())}</div>` : "<h2>Sans chronomètre</h2>"}</div><div class="row"><span class="doux">${S.qs.filter(x => x.c !== null).length}/${S.qs.length} réponses</span>${boutonTheme()}<button id="quitter">Accueil</button><button class="fort" id="rendre">Rendre la copie</button></div></div>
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
  db.hist.push({ d: t, mode: S.mode, nom: S.nom, ok, n: S.qs.length, s, dur: Math.round(Math.min(S.mode === "blanc" ? DUREE : 1e9, (t - S.t0) / 1000)), c: coder(S.qs), ...(S.reel ? { reel: 1 } : {}), ...(temps ? { fin: 1 } : {}) }); if (db.hist.length > 600) db.hist.shift();
  db.et = Date.now(); db.cur = null; sauver(); synchro(); location.hash === "#copies/" + t ? page() : location.hash = "copies/" + t;
}
function resultats(h, k) {
  const S = { qs: decoder(h.c), reel: h.reel }, B = bareme(S), note = sur40(h), recue = /^[ra]/.test(k), entier = !h.part, compte = h.mode === "blanc" && h.n >= 40, vides = S.qs.filter(q => q.c === null).length;
  const faux = new Set(S.qs.filter(q => q.c !== q.a).map(q => q.id)).size, manque = CIBLE - note, bas = entier ? Object.entries(B.par).filter(([, p]) => p.s < 3).map(([m]) => MATIERES[m].nom) : [];
  app.innerHTML = `${k[0] === "a" ? `<p><a href="#${location.hash.slice(1).split("/").slice(0, 2).join("/")}">‹ Toutes ses copies</a></p>` : ""}<h1>${recue ? "Copie de " + echap(h.p) : h.fin ? "Temps écoulé, copie ramassée" : "Copie corrigée"}</h1><p class="doux">${titre(h)}, ${date(h.d)}</p><div class="res"><div><div class="note">${dec(note)}<small>/40</small></div><p class="${manque <= 0 ? "vert" : "rouge"}"><b>${manque <= 0 ? `Objectif de ${CIBLE}/40 atteint` : `Il manque ${dec(manque)} point${manque >= 2 ? "s" : ""} pour ${CIBLE}/40`}</b></p><p class="doux">${h.ok} sur ${h.n}${h.dur ? ` en ${hms(h.dur)}` : ""}</p></div>
  <div>${entier ? Object.entries(B.par).map(([m, p]) => `<div class="jauge"><span>${MATIERES[m].nom}</span><div><i style="width:${5 * p.s}%"></i></div><b>${dec(p.s)}/20</b></div>`).join("") : `<p>Cette copie date d'avant l'enregistrement des sujets : seules les questions ratées ont pu être retrouvées.</p>`}</div></div>
  ${bas.length ? `<p class="rouge"><b>Sous 3/20 en ${bas.join(", ")} : note éliminatoire.</b></p>` : ""}${!recue && compte && entier && vides > h.n / 2 ? `<p class="rouge"><b>Jour non validé : réponds à au moins la moitié des questions.</b></p>` : ""}
  <div class="row"><button data-pdf="${k}:0">Sujet PDF</button><button data-pdf="${k}:1">Corrigé PDF</button>${recue ? "" : `<button class="fort" id="envoi">Envoyer</button>`}</div>
  <section><div class="tb"><h2>Corrections</h2>${faux && faux < S.qs.length ? `<label class="filtre"><input type="checkbox" id="filtre"> Seulement les erreurs</label>` : ""}</div>${S.qs.map((q, i) => `<details class="${q.c === q.a ? "bon" : ""}"><summary><b class="${q.c === q.a ? "vert" : "rouge"}">${q.c === q.a ? "Juste" : q.c === null ? "Vide" : "Faux"}</b><div>${i + 1}. ${q.q} ${origine(q)}</div></summary><div class="in">${figures(q)}${options(q, 1, 0)}<div class="corr">${correction(q)}</div></div></details>`).join("")}</section>`;
  actions(h); if ($("#envoi")) $("#envoi").onclick = () => envoyer(h); if ($("#filtre")) $("#filtre").onchange = e => $$("details.bon").forEach(d => d.hidden = e.target.checked);
}
sauver(); db.cur && db.cur.mode === "blanc" && !reste() ? terminer(true) : db.cur && !ferme() && !/^#(recu|groupe)=/.test(location.hash) ? seance() : page(); notifier(); synchro(); verifierComptes();
document.addEventListener("visibilitychange", () => { if (!document.hidden && $("#haut nav")) { notifier(); synchro(); if (db.vuLe !== jour()) { db.vuLe = jour(); page() } } });
}
