const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export async function callMlApi<TResponse>(
  endpoint: string,
  method: "GET" | "POST" = "POST",
  body?: unknown
): Promise<TResponse> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    method,
    headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
    body: method === "POST" && body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${errText}`);
  }
  return (await res.json()) as TResponse;
}
