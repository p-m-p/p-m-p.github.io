// A stand-in for the shell's REST client. Requests go over HTTP and streams
// over WebSockets, like the real client, so tests mock the backend rather than
// the client.
export const api = {
  async post(url: string, body: unknown): Promise<unknown> {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`POST ${url} responded with ${response.status}`);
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
