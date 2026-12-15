import { NextRequest, NextResponse } from 'next/server';

export class RequestBodyError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function readJsonBody(request: NextRequest, maxBytes = 32768): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new RequestBodyError(400, 'Request body is required');
  const decoder = new TextDecoder();
  let size = 0;
  let content = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new RequestBodyError(413, 'Request body is too large'); }
      content += decoder.decode(value, { stream: true });
    }
    content += decoder.decode();
    return JSON.parse(content);
  } catch (error) {
    if (error instanceof RequestBodyError) throw error;
    if (error instanceof SyntaxError) throw new RequestBodyError(400, 'Invalid JSON');
    throw error;
  }
}

export function bodyErrorResponse(error: unknown) {
  return error instanceof RequestBodyError ? NextResponse.json({ error: error.message }, { status: error.status }) : null;
}
