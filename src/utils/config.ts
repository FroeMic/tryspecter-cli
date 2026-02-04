import 'dotenv/config';

const BASE_URL = 'https://app.tryspecter.com/api/v1';

export interface Config {
  apiKey: string;
  baseUrl: string;
}

function getApiKey(): string {
  const key = process.env.SPECTER_API_KEY;
  if (!key) {
    throw new Error(
      'SPECTER_API_KEY environment variable is not set. ' +
        'Set it in your environment or use --api-key flag.'
    );
  }
  return key;
}

export function getConfig(apiKeyOverride?: string): Config {
  return {
    apiKey: apiKeyOverride ?? getApiKey(),
    baseUrl: BASE_URL,
  };
}
