const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

/** Trả về undefined nếu URL dùng protocol nguy hiểm như javascript: hoặc data:. */
export function safeHref(url: string | null | undefined): string | undefined {
  const value = url?.trim();
  if (!value) return undefined;
  try {
    // URL tương đối và #anchor được resolve theo base giả nên cũng qua được bước này.
    return SAFE_PROTOCOLS.has(new URL(value, "https://base.invalid").protocol)
      ? value
      : undefined;
  } catch {
    return undefined;
  }
}
