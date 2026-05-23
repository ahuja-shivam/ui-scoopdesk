import { BedrockRuntimeClient, ConverseStreamCommand } from '@aws-sdk/client-bedrock-runtime';

const MODEL_ID = process.env.AWS_BEDROCK_MODEL_ID ?? 'us.anthropic.claude-sonnet-4-6-20251115-v1:0';

export async function POST(req) {
  const { title, description, comments = [] } = await req.json();

  const client = new BedrockRuntimeClient({
    region: process.env.AWS_REGION ?? 'us-east-1',
    token: async () => ({ token: process.env.AWS_BEARER_TOKEN_BEDROCK }),
  });

  const commentLines = comments
    .slice(0, 12)
    .map((c) => `${c.actor}: ${c.text}`)
    .join('\n');

  const userPrompt = [
    `Issue: ${title}`,
    description ? `\nDescription:\n${description}` : '',
    commentLines ? `\nConversation:\n${commentLines}` : '',
  ].filter(Boolean).join('');

  const command = new ConverseStreamCommand({
    modelId: MODEL_ID,
    system: [{
      text: 'You are a concise support-issue analyst. Given a customer issue and its context, write a tight 3–5 sentence plain-prose summary covering: what the problem is, its impact on the customer, current status, and any key actions taken. No bullet points, no markdown headers, no preamble.',
    }],
    messages: [{ role: 'user', content: [{ text: userPrompt }] }],
    inferenceConfig: { maxTokens: 400, temperature: 0.2 },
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

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (err) {
    console.error('[POST /api/issues/[id]/summary]', err.message);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
