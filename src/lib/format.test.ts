import { describe, expect, it } from "vitest";
import { shortDuration, successRate } from "./format";

describe("format helpers", () => {
  it("formats seconds and minutes", () => {
    expect(shortDuration(42)).toBe("42s");
    expect(shortDuration(82)).toBe("1m 22s");
    expect(shortDuration(0)).toBe("—");
  });

  it("calculates success rate safely", () => {
    expect(successRate(8, 10)).toBe(80);
    expect(successRate(0, 0)).toBe(0);
  });
});
