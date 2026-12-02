// PAGES LÉGALES DU PORTAIL — exécuté par GitHub Actions (aucun secret nécessaire).
// Source unique : les textes enregistrés dans l'administration OUVRIO (Contenus → Pages légales), lus sur les adresses
// PUBLIQUES de l'API (les mêmes que l'application). Ce script les recopie TELS QUELS en pages HTML simples :
//   confidentialite/  conditions/  mentions-legales/  suppression-compte/
// - lisibles sans connexion, sans JavaScript, sans cookie ni outil de mesure ;
// - le texte n'est jamais modifié ni réécrit : il est seulement mis en forme (## titre, - liste, **gras**), tout HTML est neutralisé ;
// - si le serveur ne répond pas ou renvoie un texte anormal, la page déjà en ligne est GARDÉE telle quelle (échec signalé en rouge) ;
// - la date « Mise à jour » est celle où une nouvelle version enregistrée dans l'administration a été vue pour la première fois.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';

const API = (process.env.OUVRIO_API || 'https://ouvrio-app-api.onrender.com').replace(/\/$/, '');
const ROOT = path.resolve(process.env.SORTIE_PAGES || '.');
const STATE = path.join(ROOT, 'donnees', 'pages-legales.json');
const SITE = 'https://telecharger.myouvrio.com';
const UA = 'OUVRIO-portail-pages-legales-bot/1.0';
const WHATSAPP = { num: '2250556032123', label: '+225 05 56 03 21 23' }; // assistance officielle (déjà affichée sur le portail)
const EMAIL = 'myouvrio@gmail.com';
const NOW = process.env.MAINTENANT ? new Date(process.env.MAINTENANT) : new Date(); // MAINTENANT : uniquement pour les tests

export const PAGES = [
  { key: 'legal.confidentialite', dir: 'confidentialite', nav: 'Confidentialité' },
  { key: 'legal.conditions', dir: 'conditions', nav: 'Conditions d’utilisation' },
  { key: 'legal.mentions', dir: 'mentions-legales', nav: 'Mentions légales' },
  { key: 'legal.suppression', dir: 'suppression-compte', nav: 'Supprimer mon compte' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(p, tries = Number(process.env.ESSAIS || 4)) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(API + p, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`HTTP ${r.status} sur ${p}`);
      return await r.json();
    } catch (e) { if (i >= tries) throw e; await sleep(4000 * i); } // le serveur peut être en train de redémarrer
  }
}

// Mise en forme identique à celle des pages du serveur (renderText) : « ## Titre », « - élément », **gras », paragraphes.
const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function renderText(body) {
  const inline = (t) => e(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const out = []; let list = null;
  for (const line of String(body || '').split('\n')) {
    const l = line.trim();
    if (l.startsWith('- ')) { if (!list) list = []; list.push(`<li>${inline(l.slice(2))}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join('')}</ul>`); list = null; }
    if (!l) continue;
    out.push(l.startsWith('## ') ? `<h2>${inline(l.slice(3))}</h2>` : `<p>${inline(l)}</p>`);
  }
  if (list) out.push(`<ul>${list.join('')}</ul>`);
  return out.join('\n');
}

const dateFr = (iso) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Abidjan' });

// Formulaire de demande de suppression : envoyé au formulaire public DÉJÀ en service sur le serveur OUVRIO
// (mêmes champs que la page du serveur ; fonctionne sans JavaScript). Si le serveur est indisponible : e-mail et WhatsApp.
const deletionForm = () => `<section class="form" id="formulaire"><h2>Formulaire de demande</h2>
<form method="post" action="${e(API)}/suppression-compte" accept-charset="utf-8">
<label for="c">Téléphone ou e-mail de votre compte</label><input id="c" name="contact" required minlength="6" maxlength="160" autocomplete="tel">
<label for="r">Motif (facultatif)</label><textarea id="r" name="reason" rows="3" maxlength="500"></textarea>
<button class="btn" type="submit">Demander la suppression</button></form>
<p class="m">Si le formulaire ne répond pas, envoyez votre demande à <a href="mailto:${EMAIL}?subject=${encodeURIComponent('Suppression de compte OUVRIO')}">${EMAIL}</a> ou sur <a href="https://wa.me/${WHATSAPP.num}">WhatsApp ${WHATSAPP.label}</a>.</p></section>`;

export function page(p, data, info) {
  const title = data.title;
  const nav = PAGES.map((x) => (x.dir === p.dir ? `<b>${e(x.nav)}</b>` : `<a href="../${x.dir}/">${e(x.nav)}</a>`)).join('');
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)} — OUVRIO</title>
<meta name="description" content="${e(title)} de l'application OUVRIO.">
<link rel="canonical" href="${SITE}/${p.dir}/">
<link rel="icon" href="../icone-192.png">
<meta name="referrer" content="no-referrer">
<style>
*{box-sizing:border-box}body{margin:0;background:#E9EDF3;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1f2a3c;line-height:1.6}
.w{max-width:760px;margin:0 auto;background:#fff;min-height:100vh}header{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid #E3E8F0}
header img{height:30px;width:auto}header a.home{margin-left:auto;color:#0B2447;font-weight:700;font-size:14px;text-decoration:none;border:1.5px solid #E3E8F0;border-radius:999px;padding:6px 12px}
main{padding:18px 20px 8px}h1{color:#0B2447;font-size:24px;line-height:1.25;margin:4px 0 6px}h2{color:#0B2447;font-size:17px;margin:24px 0 6px}
p,li{font-size:15.5px}ul{padding-left:22px}.m{color:#5B6578;font-size:13.5px}a{color:#19376D}
.form{margin-top:26px;padding:16px;border:1px solid #E3E8F0;border-radius:14px;background:#F6F8FB}.form h2{margin-top:0}
label{display:block;font-weight:700;margin:12px 0 6px}input,textarea{width:100%;padding:12px;border:1px solid #C9D3E0;border-radius:10px;font:inherit;background:#fff}
.btn{margin-top:14px;background:#D95700;color:#fff;border:0;border-radius:10px;padding:13px 18px;font:inherit;font-weight:700;cursor:pointer;width:100%}
footer{padding:18px 20px 32px;border-top:1px solid #E3E8F0;margin-top:26px;font-size:14px}footer nav{display:flex;flex-wrap:wrap;gap:6px 16px;margin-bottom:12px}
</style>
</head>
<body><div class="w">
<header><a href="../"><img src="../logo.webp" alt="OUVRIO" width="120" height="30"></a><a class="home" href="../">Accueil</a></header>
<main>
<h1>${e(title)}</h1>
${info.date ? `<p class="m">Mise à jour : ${e(dateFr(info.date))}</p>` : ''}
${renderText(data.body)}
${p.key === 'legal.suppression' ? deletionForm() : ''}
</main>
<footer><nav aria-label="Informations légales">${nav}</nav>
<p class="m"><a href="../">Télécharger l’application OUVRIO</a> · <a href="https://wa.me/${WHATSAPP.num}">WhatsApp ${WHATSAPP.label}</a> · <a href="mailto:${EMAIL}">${EMAIL}</a></p></footer>
</div></body>
</html>
`;
}

async function readJson(f) { try { return JSON.parse(await readFile(f, 'utf8')); } catch { return null; } }

async function main() {
  const state = (await readJson(STATE)) || {};
  const problems = [];
  for (const p of PAGES) {
    let r;
    try { r = await get('/v1/contenus/' + encodeURIComponent(p.key)); } catch (err) { problems.push(`${p.dir} : serveur injoignable (${err.message}) — page actuelle gardée`); continue; }
    const v = r && r.value;
    if (!v || r.key !== p.key || typeof v.title !== 'string' || !v.title.trim() || typeof v.body !== 'string' || v.body.trim().length < 20) {
      problems.push(`${p.dir} : réponse anormale du serveur (titre ou texte absent) — page actuelle gardée`); continue;
    }
    const data = { title: v.title.trim().slice(0, 200), body: v.body.slice(0, 100000) };
    const version = Number(r.version) || 0;
    const prev = state[p.key];
    const same = prev && prev.version === version && prev.title === data.title && prev.body === data.body;
    const info = same ? prev : { version, title: data.title, body: data.body, date: version > 0 ? NOW.toISOString() : null };
    state[p.key] = info;
    await mkdir(path.join(ROOT, p.dir), { recursive: true });
    await writeFile(path.join(ROOT, p.dir, 'index.html'), page(p, data, info));
    // Avertissements (jaunes) : la page est publiée telle qu'enregistrée, mais le texte semble incomplet.
    if (version === 0) console.log(`::warning title=${p.nav}::Texte jamais enregistré dans l'administration : le texte par défaut du serveur est publié.`);
    if (/\[À COMPLÉTER|à compléter|Document provisoire/i.test(data.body)) console.log(`::warning title=${p.nav}::Le texte contient encore une mention « à compléter » ou « provisoire ».`);
    console.log(`${p.dir}/ : version ${version}${same ? ' (inchangée)' : ' (mise à jour)'}`);
  }
  await mkdir(path.dirname(STATE), { recursive: true });
  await writeFile(STATE, JSON.stringify(state, null, 1) + '\n');
  // Plan du site pour les moteurs de recherche.
  const urls = ['', ...PAGES.map((p) => p.dir + '/')];
  await writeFile(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  if (problems.length) { for (const m of problems) console.log(`::error::${m}`); process.exit(1); }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((err) => { console.error('ÉCHEC :', err.message); process.exit(1); });
