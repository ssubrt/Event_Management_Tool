export function logServerError(event: string, error: unknown) {
  const details = error && typeof error === 'object' ? error as { name?: string; code?: string } : null;
  console.error(JSON.stringify({
    level: 'error',
    event,
    at: new Date().toISOString(),
    errorType: details?.name ?? typeof error,
    code: details?.code,
  }));
}
