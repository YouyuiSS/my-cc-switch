import type { ProviderCategory } from "@/types";

/**
 * 是否为「自定义供应商」——extra_headers / extra_body 只对这类放开。
 *
 * 自定义供应商**不持久化 category**：新建时表单态是 `"custom"`，存库后是 `undefined`
 * （`AddProviderDialog` 仅在有 `presetCategory` 时才写 category）。因此编辑已存的自定义
 * 供应商时 category 为 `undefined`——必须把「无分类」也算作自定义，否则编辑态会隐藏字段、
 * 且保存时把配置清空。官方/第三方/聚合等预设都带明确 category，天然被排除。
 */
export function isCustomProviderCategory(
  category: ProviderCategory | undefined | null,
): boolean {
  return category == null || category === "custom";
}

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
