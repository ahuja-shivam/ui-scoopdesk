import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';

const MODEL_ID = process.env.AWS_BEDROCK_MODEL_ID ?? 'us.anthropic.claude-haiku-4-5-20251001-v1:0';

export async function POST(req) {
  const { description, category, priority, firm } = await req.json();
  const plainDescription = (description ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plainDescription || plainDescription.length < 10) {
    return Response.json({ error: 'description is required' }, { status: 400 });
  }

  const client = new BedrockRuntimeClient({
    region: process.env.AWS_REGION ?? 'us-east-1',
    token: async () => ({ token: process.env.AWS_BEARER_TOKEN_BEDROCK }),
  });

  const context = [
    `Issue description: ${plainDescription}`,
    category ? `Category: ${category}` : '',
    priority ? `Priority: ${priority}` : '',
    firm     ? `Client: ${firm}`     : '',
  ].filter(Boolean).join('\n');

  const command = new ConverseCommand({
    modelId: MODEL_ID,
    system: [{
      text: 'You are a technical support specialist. Write a short, specific issue title (max 12 words, under 100 characters) that summarizes the problem in the description provided. Output the title only — no quotes, no markdown, no trailing period.',
    }],
    messages: [{ role: 'user', content: [{ text: context }] }],
    inferenceConfig: { maxTokens: 60, temperature: 0.4 },
  });

  try {
    const response = await client.send(command);
    const title = response.output?.message?.content?.[0]?.text?.trim() ?? '';
    return Response.json({ title });
  } catch (err) {
    console.error('[POST /api/issues/generate-title]', err.message);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
