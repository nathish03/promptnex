import type { ChatMessage, HealthStatus, ToolId, ToolRunResponse } from '../types';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export class ApiClientError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the PromptNax backend server. Make sure the backend is running on port 5000.',
      0,
      'NETWORK_ERROR'
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errObj = payload as { error?: string; code?: string } | null;
    throw new ApiClientError(
      errObj?.error || `Request failed with status ${response.status}.`,
      response.status,
      errObj?.code
    );
  }

  return payload as T;
}

export async function fetchHealth(): Promise<HealthStatus> {
  return requestJson<HealthStatus>('/api/health');
}

export async function sendChatMessage(
  messages: Array<Pick<ChatMessage, 'role' | 'content'>>,
  signal?: AbortSignal
): Promise<{ reply: string; model: string; provider: string; timestamp: string }> {
  return requestJson('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ messages }),
    signal,
  });
}

export async function runAiTool<T = Record<string, unknown>>(
  toolId: ToolId,
  input: Record<string, unknown>
): Promise<ToolRunResponse<T>> {
  return requestJson<ToolRunResponse<T>>(`/api/tools/${toolId}`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
