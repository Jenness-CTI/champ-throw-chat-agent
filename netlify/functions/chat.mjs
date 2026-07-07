import { CHAMP_THROW_KNOWLEDGE } from './knowledge.mjs';

const OPENAI_URL = 'https://api.openai.com/v1/responses';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export default async (request) => {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  const apiKey = process.env.OPENAI_API_KEY || globalThis.Netlify?.env?.get?.('OPENAI_API_KEY');
  const model = process.env.OPENAI_MODEL || globalThis.Netlify?.env?.get?.('OPENAI_MODEL') || 'gpt-4.1-mini';

  if (!apiKey) {
    return json({
      error: 'The chat is not connected yet. Add OPENAI_API_KEY in Netlify environment variables, then redeploy.'
    }, 500);
  }

  try {
    const body = await request.json();
    const incoming = Array.isArray(body.messages) ? body.messages : [];
    const messages = incoming
      .filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
      .slice(-12)
      .map((item) => ({
        role: item.role,
        content: item.content.slice(0, 3000)
      }));

    if (!messages.length) {
      return json({ error: 'Please enter a question.' }, 400);
    }

    const openAIResponse = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        instructions: CHAMP_THROW_KNOWLEDGE,
        input: messages,
        max_output_tokens: 600
      })
    });

    const data = await openAIResponse.json().catch(() => ({}));

    if (!openAIResponse.ok) {
      console.error('OpenAI API error', openAIResponse.status, data);
      const detail = data?.error?.message || 'The assistant could not connect to OpenAI.';
      return json({ error: detail }, 502);
    }

    let reply = typeof data.output_text === 'string' ? data.output_text.trim() : '';

    if (!reply && Array.isArray(data.output)) {
      reply = data.output
        .flatMap((item) => Array.isArray(item.content) ? item.content : [])
        .map((part) => part?.text || part?.output_text || '')
        .filter(Boolean)
        .join('\n')
        .trim();
    }

    if (!reply) {
      reply = 'I had trouble generating that answer. Please try asking another way.';
    }

    return json({ reply });
  } catch (error) {
    console.error('Chat function error', error);
    return json({ error: 'Something went wrong while processing the message.' }, 500);
  }
};

export const config = {
  path: '/.netlify/functions/chat'
};
