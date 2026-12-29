export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, max_tokens = 150 } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const requestedMaxTokens = Number.isInteger(max_tokens) ? max_tokens : 512;
    const maxCompletionTokens = Math.min(Math.max(requestedMaxTokens, 1024), 2048);

    // Use Groq API (free, fast, great models)
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        model: 'openai/gpt-oss-120b',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful medical assistant providing health advice and information.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_completion_tokens: maxCompletionTokens,
        reasoning_effort: 'low',
        reasoning_format: 'hidden',
        temperature: 0.7
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('Groq error:', response.status, data);
      return res.status(response.status).json({ 
        error: data.error?.message || `Groq API error: ${response.status}`,
        details: data
      });
    }
    
    const choice = data.choices?.[0];
    const generatedText = choice?.message?.content?.trim();
    if (!generatedText) {
      console.error('Groq returned an empty completion', {
        finishReason: choice?.finish_reason,
        completionTokens: data.usage?.completion_tokens
      });
      return res.status(502).json({ error: 'Groq returned an empty response' });
    }

    return res.status(200).json([{
      generated_text: generatedText
    }]);
  } catch (error) {
    console.error('Groq API Error:', error);
    return res.status(500).json({ error: error.message || 'Failed to get AI response' });
  }
}
