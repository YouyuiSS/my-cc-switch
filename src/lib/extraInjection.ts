/**
 * 供应商级 extra_headers 文本解析（前端共用）。
 *
 * 把 JsonEditor 里的原始 JSON 文本解析成 `Record<string, string>`，用于「拉取模型列表」
 * 等需要把自定义头一并带上的前端调用。只保留**字符串值**的键（HTTP 头值必须是字符串；
 * 非字符串值在后端也会被 `parse_extra_headers` 丢弃，这里提前过滤保持一致）。
 *
 * 空文本 / 非法 JSON / 非对象 / 无有效键 → 返回 `undefined`（即「不带自定义头」）。
 */
export function parseExtraHeadersText(
  text: string,
): Record<string, string> | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return undefined;
    }
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (key.trim() && typeof value === "string") {
        out[key] = value;
      }
    }
    return Object.keys(out).length > 0 ? out : undefined;
  } catch {
    return undefined;
  }
}
