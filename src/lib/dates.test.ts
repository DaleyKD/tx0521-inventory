import { afterEach, describe, expect, it, vi } from "vitest";
import { formatDay, today } from "./dates";

afterEach(() => vi.useRealTimers());

describe("dates", () => {
  it("uses the troop's day, not the server's UTC day", () => {
    vi.useFakeTimers({ now: new Date("2026-12-15T03:00:00Z") });
    expect(today()).toBe("2026-12-14");
  });

  it("formats a stored day without shifting it", () => {
    expect(formatDay("2026-12-14")).toBe("Dec 14, 2026");
  });
});
