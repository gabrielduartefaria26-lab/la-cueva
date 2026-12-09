// La Cueva — Stripe Checkout (Vercel Serverless Function)
// Requer a variável de ambiente STRIPE_SECRET_KEY (conta da Ana) na Vercel.
// Aceita cartão e Klarna, em euros. Não commitar chaves no código.

const Stripe = require('stripe');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    res.status(500).json({ error: 'Stripe não configurado (STRIPE_SECRET_KEY ausente).' });
    return;
  }
  try {
    const stripe = Stripe(key);
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const items = (body && body.items) || [];
    if (!items.length) {
      res.status(400).json({ error: 'Carrinho vazio.' });
      return;
    }

    const line_items = items.map((i) => ({
      price_data: {
        currency: 'eur',
        product_data: { name: String(i.name).slice(0, 120) },
        unit_amount: Math.round(Number(i.price) * 100),
      },
      quantity: Math.max(1, parseInt(i.qty, 10) || 1),
    }));

    const origin = req.headers.origin || `https://${req.headers.host}`;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card', 'klarna'],
      line_items,
      shipping_address_collection: { allowed_countries: ['DE', 'AT'] },
      success_url: `${origin}/sucesso.html`,
      cancel_url: `${origin}/carrinho.html`,
      locale: 'de',
    });

    res.status(200).json({ url: session.url });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
