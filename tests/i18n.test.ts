import { describe, expect, it } from "vitest";
import { dictionaries, t, type Locale } from "@/lib/i18n";

describe("i18n dictionary and lookup", () => {
  it("returns English and Hindi translations for matching keys", () => {
    expect(t("en", "ctaCustomer")).toBe("Order 20L Water Can");
    expect(t("hi", "ctaCustomer")).toBe("20L पानी कैन ऑर्डर करें");
    expect(t("en", "statusDelivered")).toBe("Delivered");
    expect(t("hi", "statusDelivered")).toBe("डिलीवर हुआ");
  });

  it("keeps identical key coverage across English and Hindi dictionaries", () => {
    const enKeys = Object.keys(dictionaries.en).sort();
    const hiKeys = Object.keys(dictionaries.hi).sort();
    expect(hiKeys).toEqual(enKeys);
  });

  it("falls back to English when an unknown locale is passed", () => {
    const unknownLocale = "fr" as Locale;
    expect(t(unknownLocale, "brandName")).toBe("Water-Jal");
  });
});
