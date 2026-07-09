const express = require('express');
const rateLimit = require('express-rate-limit');
const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

app.use('/api/chat', rateLimit({ windowMs: 10 * 60 * 1000, max: 20 }));

app.post('/api/chat', async (req, res) => {
try {
const { system, messages } = req.body;

const r = await fetch('https://api.anthropic.com/v1/messages', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'x-api-key': process.env.ANTHROPIC_API_KEY,
'anthropic-version': '2023-06-01'
},
body: JSON.stringify({
        model: 'claude-sonnet-5',
max_tokens: 1000,
system,
messages
})
});

const data = await r.json();
if (!r.ok) {
return res.status(r.status).json({ error: data?.error?.message || 'Erro na API' });
}

    const textBlock = data.content?.find(c => c.type === 'text');
            const reply = textBlock?.text || 'Resposta vazia.';
res.json({ reply });
} catch (err) {
res.status(500).json({ error: err.message });
}
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Rodando na porta ${PORT}`));
