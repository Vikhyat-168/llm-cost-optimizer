export function monthlyCost(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  inputPrice: number, // USD per 1M tokens
  outputPrice: number, // USD per 1M tokens
): number {
  return (requests * (inputTokens * inputPrice + outputTokens * outputPrice)) / 1_000_000;
}