interface SummaryProviderInput {
  prompt: string;
  fallback: string;
}

export async function generateSummary({
  prompt,
  fallback
}: SummaryProviderInput): Promise<string> {
  if (!process.env.OPENAI_API_KEY) {
    return fallback;
  }

  // This boundary intentionally isolates future provider-specific logic.
  // The MVP falls back to deterministic summaries unless an API integration is configured.
  return `${fallback}\n\nAI provider configured: replace this stub with a live summary call. Prompt seed: ${prompt.slice(0, 120)}`;
}
