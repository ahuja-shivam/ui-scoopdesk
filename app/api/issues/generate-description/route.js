import { BedrockRuntimeClient, ConverseStreamCommand } from '@aws-sdk/client-bedrock-runtime';

const MODEL_ID = process.env.AWS_BEDROCK_MODEL_ID ?? 'us.anthropic.claude-haiku-4-5-20251001-v1:0';

export async function POST(req) {
  const { title, category, priority, firm } = await req.json();
  if (!title?.trim()) {
    return new Response(JSON.stringify({ error: 'title is required' }), {
      status: 400, headers: { 'Content-Type': 'application/json' },
    });
  }

  const client = new BedrockRuntimeClient({
    region: process.env.AWS_REGION ?? 'us-east-1',
    token: async () => ({ token: process.env.AWS_BEARER_TOKEN_BEDROCK }),
  });

  const context = [
    `Issue title: ${title.trim()}`,
    category ? `Category: ${category}` : '',
    priority ? `Priority: ${priority}` : '',
    firm     ? `Client: ${firm}`     : '',
  ].filter(Boolean).join('\n');

  const command = new ConverseStreamCommand({
    modelId: MODEL_ID,
    system: [{
      text: 'You are a technical support specialist helping clients write clear, structured issue reports. Write a concise issue description (3–5 sentences) based on the details provided. Cover: what the problem is, what was expected vs what happened, and any relevant context. Output the description only — no preamble, no labels, no markdown headers.',
    }],
    messages: [{ role: 'user', content: [{ text: context }] }],
    inferenceConfig: { maxTokens: 300, temperature: 0.4 },
  });

  try {
    const response = await client.send(command);
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of response.stream) {
            const text = chunk.contentBlockDelta?.delta?.text;
            if (text) controller.enqueue(encoder.encode(text));
          }
        } finally {
          controller.close();
        }
      },
    });
    return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  } catch (err) {
    console.error('[POST /api/issues/generate-description]', err.message);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
}
