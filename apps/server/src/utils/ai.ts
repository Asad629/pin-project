import Anthropic from "@anthropic-ai/sdk";
import Boom from "@hapi/boom";

type AIProvider = "claude" | "openai";

interface AIConfig {
  provider: AIProvider;
  model?: string;
}

interface CompletionOptions {
  systemPrompt: string;
  userMessage: string;
  maxTokens?: number;
}

const DEFAULT_CONFIG: AIConfig = {
  provider: "claude",
  model: "claude-haiku-4-5",
};

const anthropicClient = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function getCompletion(
  options: CompletionOptions,
  config: AIConfig = DEFAULT_CONFIG,
): Promise<string> {
  const { systemPrompt, userMessage, maxTokens = 100 } = options;

  switch (config.provider) {
    case "claude": {
      const response = await anthropicClient.messages.create({
        model: config.model || "claude-haiku-4-5",
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
        output_config: {
          format: {
            type: "json_schema",
            schema: {
              type: "array",
              items: {
                type: "string",
              },
            },
          },
        },
      });

      if (response.content[0].type !== "text") {
        throw Boom.internal("Invalid content block returned from AI provider");
      }

      return response.content[0].text;
    }

    case "openai": {
      throw Boom.notImplemented("OpenAI provider not yet implemented");
    }

    default:
      throw Boom.badRequest(`Unknown AI provider: ${config.provider}`);
  }
}

export { anthropicClient, getCompletion };
export type { AIConfig, CompletionOptions };
