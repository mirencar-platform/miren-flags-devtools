import type { EvaluationContext } from './types.js';

export const REDACTED_CLIENT_KEY = '<MIREN_CLIENT_KEY>';
export const FALLBACK_OFREP_BASE_URL = '<MIREN_OFREP_BASE_URL>';

const SECRET_PATTERNS: Array<{ regex: RegExp; replacement: string }> = [
  // Bearer tokens
  {
    regex: /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi,
    replacement: `Bearer ${REDACTED_CLIENT_KEY}`,
  },
  // Authorization / Api-Key headers in text
  {
    regex: /((?:authorization|x-api-key|api-key|x-auth-token|x-access-token)\s*[:=]\s*["']?)([^\s"',;]+)/gi,
    replacement: `$1${REDACTED_CLIENT_KEY}`,
  },
  // Signed SSE URLs or query string tokens
  {
    regex: /([?&](?:token|key|api_key|apiKey|clientKey|sig|signature|auth)=)([^&\s"']+)/gi,
    replacement: `$1${REDACTED_CLIENT_KEY}`,
  },
];

export function redactSecrets(input: string): string {
  let output = input;
  for (const { regex, replacement } of SECRET_PATTERNS) {
    output = output.replace(regex, replacement);
  }
  return output;
}

export function getDiagnosticHint(message?: string, errorCode?: string): string | undefined {
  const combined = `${message ?? ''} ${errorCode ?? ''}`.toLowerCase();
  if (
    combined.includes('401') ||
    combined.includes('403') ||
    combined.includes('unauthorized') ||
    combined.includes('forbidden')
  ) {
    return 'Authentication failed (401/403). Verify your Miren Client Key and project environment.';
  }
  if (
    combined.includes('cors') ||
    combined.includes('failed to fetch') ||
    combined.includes('networkerror') ||
    combined.includes('load failed')
  ) {
    return 'Network/CORS error. Ensure your Miren Flags VPS allows this origin in CORS headers and the OFREP URL is reachable.';
  }
  return undefined;
}

export function buildRedactedOfrepCurl(
  context: EvaluationContext,
  ofrepUrl?: string,
): string {
  const baseUrl = ofrepUrl?.trim()
    ? redactSecrets(ofrepUrl.trim()).replace(/\/$/, '')
    : FALLBACK_OFREP_BASE_URL;
  const body = JSON.stringify({ context }, null, 2);

  return [
    `curl -X POST "${baseUrl}/ofrep/v1/evaluate/flags" \\`,
    `  -H "Content-Type: application/json" \\`,
    `  -H "Authorization: Bearer ${REDACTED_CLIENT_KEY}" \\`,
    `  -d '${body.replace(/'/g, "'\\''")}'`,
  ].join('\n');
}

export function formatContextJson(context: EvaluationContext): string {
  return JSON.stringify(context, null, 2);
}
