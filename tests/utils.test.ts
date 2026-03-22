import { describe, expect, it } from "vitest";

import { formatCurrency, sentenceCase, toneForStatus } from "@/lib/utils";

describe("utils", () => {
  it("formats usd cents", () => {
    expect(formatCurrency(2900, "usd")).toBe("$29.00");
  });

  it("normalizes enum-like labels", () => {
    expect(sentenceCase("waiting_external_confirmation")).toBe("Waiting External Confirmation");
  });

  it("maps status tones for ready values", () => {
    expect(toneForStatus("ready")).toBe("success");
    expect(toneForStatus("failed")).toBe("danger");
  });
});
