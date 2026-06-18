import { describe, it, expect } from "vitest";
import {
  isCustomProviderCategory,
  parseExtraHeadersText,
} from "@/lib/extraInjection";

describe("isCustomProviderCategory", () => {
  it("treats a custom provider as custom in add mode (category 'custom')", () => {
    expect(isCustomProviderCategory("custom")).toBe(true);
  });

  it("treats an existing custom provider as custom in edit mode (no persisted category)", () => {
    // This is the exact regression: custom providers don't persist a category,
    // so on edit `category` is undefined and must still count as custom —
    // otherwise the fields hide and the saved config gets wiped.
    expect(isCustomProviderCategory(undefined)).toBe(true);
    expect(isCustomProviderCategory(null)).toBe(true);
  });

  it("excludes preset categories", () => {
    expect(isCustomProviderCategory("official")).toBe(false);
    expect(isCustomProviderCategory("cn_official")).toBe(false);
    expect(isCustomProviderCategory("cloud_provider")).toBe(false);
    expect(isCustomProviderCategory("aggregator")).toBe(false);
    expect(isCustomProviderCategory("third_party")).toBe(false);
    expect(isCustomProviderCategory("omo")).toBe(false);
    expect(isCustomProviderCategory("omo-slim")).toBe(false);
  });
});

describe("parseExtraHeadersText", () => {
  it("parses a JSON object of string headers", () => {
    expect(parseExtraHeadersText('{"X-Reasoning-Format":"think"}')).toEqual({
      "X-Reasoning-Format": "think",
    });
  });

  it("drops non-string values and empty keys", () => {
    expect(
      parseExtraHeadersText('{"X-Ok":"v","X-Num":1,"  ":"blank"}'),
    ).toEqual({ "X-Ok": "v" });
  });

  it("returns undefined for empty / invalid / non-object / empty-result input", () => {
    expect(parseExtraHeadersText("")).toBeUndefined();
    expect(parseExtraHeadersText("   ")).toBeUndefined();
    expect(parseExtraHeadersText("not json")).toBeUndefined();
    expect(parseExtraHeadersText('["a","b"]')).toBeUndefined();
    expect(parseExtraHeadersText("{}")).toBeUndefined();
    expect(parseExtraHeadersText('{"X-Num":1}')).toBeUndefined();
  });
});
