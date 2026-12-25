/** Gọi API JSON nội bộ; ném Error kèm thông báo tiếng Việt do server trả về. */
export async function requestJson(url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, init);
  const body: unknown = await response.json().catch(() => null);
  if (response.ok) return body;
  const message =
    body && typeof body === "object" && "error" in body && typeof body.error === "string"
      ? body.error
      : "Máy chủ không phản hồi đúng.";
  throw new Error(message);
}
