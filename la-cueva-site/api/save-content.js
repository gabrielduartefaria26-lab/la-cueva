// La Cueva — salva o conteúdo do painel /admin no Vercel Blob (caminho fixo content.json).
// O site lê esse blob em runtime e reflete a mudança sem novo deploy.
// Env (Vercel): ADMIN_TOKEN (senha do painel) + BLOB_READ_WRITE_TOKEN (auto, store vinculado).

const { put } = require('@vercel/blob');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

  const adminToken = process.env.ADMIN_TOKEN;
  if (!adminToken || req.headers['x-admin-token'] !== adminToken) {
    res.status(401).json({ error: 'Senha inválida.' }); return;
  }

  let content;
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    content = body && body.content;
    if (!content || !Array.isArray(content.products)) throw new Error('inválido');
  } catch (e) { res.status(400).json({ error: 'Conteúdo inválido.' }); return; }

  try {
    const { url } = await put('content.json', JSON.stringify(content, null, 2), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 60,
    });
    res.status(200).json({ ok: true, url, message: 'Publicado! O site já reflete a mudança.' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
