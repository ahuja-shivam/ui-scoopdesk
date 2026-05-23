import { BedrockClient, ListFoundationModelsCommand } from '@aws-sdk/client-bedrock';

export async function GET() {
  const client = new BedrockClient({
    region: process.env.AWS_REGION ?? 'us-east-1',
    token: async () => ({ token: process.env.AWS_BEARER_TOKEN_BEDROCK }),
  });

  try {
    const res = await client.send(new ListFoundationModelsCommand({ byProvider: 'Anthropic' }));
    const models = res.modelSummaries.map((m) => ({
      id: m.modelId,
      name: m.modelName,
      status: m.modelLifecycle?.status,
    }));
    return Response.json(models);
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
