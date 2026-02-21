export function parseContentUpdates(
  response: string
): Record<string, unknown> | null {
  const match = response.match(/<site_update>([\s\S]*?)<\/site_update>/);
  if (!match) return null;

  try {
    return JSON.parse(match[1]);
  } catch {
    console.error("Failed to parse site_update JSON:", match[1]);
    return null;
  }
}
