// A stand-in for the shell's REST client. Requests go over HTTP and streams
// over WebSockets, like the real client, so tests mock the backend rather than
// the client.
import { context, propagation } from "@opentelemetry/api";

// A failed request, with the error code from the response body if it has one
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

async function errorCode(response: Response) {
  try {
    const { code } = (await response.json()) as { code?: string };
    return code;
  } catch {
    // The body isn't JSON, so there's no code
    return;
  }
}

export const api = {
  async post(url: string, body: unknown): Promise<unknown> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    // Joins the request to the active trace, if the host has one
    propagation.inject(context.active(), headers);
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new ApiError(
        `POST ${url} responded with ${response.status}`,
        response.status,
        await errorCode(response),
      );
    }
    return response.json();
  },

  stream<T>(url: string, listener: (data: T) => void) {
    const socketUrl = new URL(url, location.href);
    socketUrl.protocol = socketUrl.protocol.replace("http", "ws");
    const socket = new WebSocket(socketUrl);
    socket.addEventListener("message", (event: MessageEvent<string>) =>
      listener(JSON.parse(event.data) as T),
    );
    return () => socket.close();
  },
};

export type Api = typeof api;
