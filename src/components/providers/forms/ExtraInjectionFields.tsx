import { useTranslation } from "react-i18next";
import { FormLabel } from "@/components/ui/form";
import JsonEditor from "@/components/JsonEditor";

interface ExtraInjectionFieldsProps {
  /** 输入框 id 前缀（用于 label htmlFor）；两个表单需传入各自唯一值。 */
  idPrefix: string;
  /** extraHeaders 的原始 JSON 文本（受控）。 */
  headersText: string;
  onHeadersChange: (value: string) => void;
  /** extraBody 的原始 JSON 文本（受控）。 */
  bodyText: string;
  onBodyChange: (value: string) => void;
}

/**
 * 自定义供应商专用：每次请求注入的 extra_headers / extra_body 字段（Claude / Codex 共用）。
 *
 * 两块都用 {@link JsonEditor}（自带 JSON 校验 + 「必须是对象」提示 + 格式化按钮）。
 * 仅在开启本地路由 / 代理接管后由本地代理注入：
 * - extraHeaders：覆盖式写入转发请求头，连通检测 / 拉取模型列表也带上；
 * - extraBody：深合并进上游请求体，叶子冲突时本配置优先（如强制关 thinking）。
 *
 * 非法 JSON / 非对象在保存时被忽略（不写入 meta），不会阻断保存。
 */
export function ExtraInjectionFields({
  idPrefix,
  headersText,
  onHeadersChange,
  bodyText,
  onBodyChange,
}: ExtraInjectionFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4 border-t pt-4">
      <div className="space-y-2">
        <FormLabel htmlFor={`${idPrefix}-extra-headers`}>
          {t("providerForm.extraHeaders", {
            defaultValue: "自定义请求头 (extra_headers)",
          })}
        </FormLabel>
        <JsonEditor
          id={`${idPrefix}-extra-headers`}
          value={headersText}
          onChange={onHeadersChange}
          rows={4}
          placeholder={'{\n  "X-Reasoning-Format": "think"\n}'}
        />
        <p className="text-xs text-muted-foreground">
          {t("providerForm.extraHeadersHint", {
            defaultValue:
              "JSON 对象（键值均为字符串）。仅在开启本地路由/代理接管后生效，覆盖式写入转发到供应商的请求头；连通检测与拉取模型列表也会带上。非法 JSON 将被忽略。",
          })}
        </p>
      </div>

      <div className="space-y-2">
        <FormLabel htmlFor={`${idPrefix}-extra-body`}>
          {t("providerForm.extraBody", {
            defaultValue: "额外请求体 (extra_body)",
          })}
        </FormLabel>
        <JsonEditor
          id={`${idPrefix}-extra-body`}
          value={bodyText}
          onChange={onBodyChange}
          rows={5}
          placeholder={
            '{\n  "chat_template_kwargs": { "enable_thinking": false }\n}'
          }
        />
        <p className="text-xs text-muted-foreground">
          {t("providerForm.extraBodyHint", {
            defaultValue:
              "任意 JSON 对象。仅在开启本地路由/代理接管后生效，深合并进每次请求的上游请求体；字段冲突时此处优先（如强制关闭 thinking）。非法 JSON 将被忽略。",
          })}
        </p>
      </div>
    </div>
  );
}
