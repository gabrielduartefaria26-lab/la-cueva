/* ==========================================================================
   La Cueva — build: content.json  ->  data.js
   Roda na Vercel a cada deploy (vercel.json: buildCommand "node build.js").
   O painel /admin edita content.json; este script regenera o site.
   ========================================================================== */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const content = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));

const products = content.products || [];
const events = content.events || [];
const posts = content.posts || [];
const company = content.company || {};

const banner = `/* ==========================================================================
   La Cueva — CONTEÚDO (GERADO automaticamente a partir de content.json)
   NÃO editar este arquivo à mão. Edite pelo painel /admin ou o content.json.
   Regenerado por build.js em cada deploy. Preços em EUR, inkl. MwSt. 19%.
   ========================================================================== */`;

const dataJs = `${banner}

const PRODUCTS = ${JSON.stringify(products, null, 2)};

const EVENTS = ${JSON.stringify(events, null, 2)};

const POSTS = ${JSON.stringify(posts, null, 2)};

const COMPANY = ${JSON.stringify(company, null, 2)};
`;

fs.writeFileSync(path.join(root, 'data.js'), dataJs);
console.log(`build ok: ${products.length} vinhos, ${events.length} eventos, ${posts.length} posts -> data.js`);
