
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { weatherWorkflow } from './workflows/weather-workflow';
import { weatherAgent } from './agents/weather-agent';
import { omniaAgent } from './agents/omnia-agent';
import { toolCallAppropriatenessScorer, completenessScorer, translationScorer } from './scorers/weather-scorer';

export const mastra = new Mastra({
  workflows: { weatherWorkflow },
  agents: { weatherAgent, omniaAgent },
  scorers: { toolCallAppropriatenessScorer, completenessScorer, translationScorer },
  storage: new LibSQLStore({
    // stores observability, scores, ... into memory storage, if it needs to persist, change to file:../mastra.db
    url: ":memory:",
  }),
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  telemetry: {
    // Telemetry is deprecated and will be removed in the Nov 4th release
    enabled: false,
  },
  observability: {
    // Enables DefaultExporter and CloudExporter for AI tracing
    default: { enabled: true },
  },
  server: {
    middleware: [
      async (context, next) => {
        // Extract resourceId from request body and set it in runtimeContext
        // This makes the userId available to all tools
        // Use raw.clone() to avoid consuming the body
        try {
          const body = await context.req.raw.clone().json();
          const runtimeContext = context.get('runtimeContext');

          if (body?.resourceId && runtimeContext) {
            runtimeContext.set('resourceId', body.resourceId);
          }
        } catch {
          // Ignore parsing errors for non-JSON requests
        }

        await next();
      },
    ],
  },
});
