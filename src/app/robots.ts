import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "*",
          "GPTBot",
          "ChatGPT-User",
          "OAI-SearchBot",
          "CCBot",
          "ClaudeBot",
          "Claude-Web",
          "anthropic-ai",
          "Google-Extended",
          "Bytespider",
          "Applebot-Extended",
          "PerplexityBot",
          "Amazonbot",
          "meta-externalagent",
          "FacebookBot",
        ],
        disallow: "/",
      },
    ],
  };
}
