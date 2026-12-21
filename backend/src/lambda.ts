import { createApp } from './app.js';

/**
 * AWS Lambda + Amazon API Gateway HTTP API Adapter (Prepared for Serverless Deployment).
 *
 * When deploying EventSphere to AWS Lambda:
 *   1. Install `serverless-http` (or `@codegenie/serverless-express`)
 *   2. Export `handler = serverless(app)`
 *   3. Configure SAM / Terraform template in `infrastructure/aws/`
 *
 * Local development runs `src/server.ts` directly via Express without AWS credentials.
 */
export const app = createApp();

export interface ApiGatewayHttpEvent {
  rawPath?: string;
  requestContext?: {
    http?: {
      method?: string;
      path?: string;
    };
  };
}

export async function handler(event: ApiGatewayHttpEvent) {
  return {
    statusCode: 501,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      error: 'Lambda adapter is prepared for deployment. Wrap `app` with `serverless-http` during AWS deployment.',
      path: event?.rawPath ?? event?.requestContext?.http?.path ?? '/',
    }),
  };
}
