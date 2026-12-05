import { describe, expect, it, vi } from "vitest";
// #region test
import { lazyInit } from "./lazyInit";

describe("lazyInit", () => {
  it("initialises module on first call", () => {
    const instance = {};
    const init = vi.fn().mockReturnValue(instance);
    const lazyInstance = lazyInit(init);

    expect(init).not.toHaveBeenCalled();
    expect(lazyInstance()).toBe(instance);
    expect(init).toHaveBeenCalledTimes(1);
  });

  it("returns initialised module on repeat calls", () => {
    const init = vi.fn().mockReturnValue({
      greet() {
        return "hello";
      },
    });
    const lazyInstance = lazyInit(init);
    const first = lazyInstance();
    const second = lazyInstance();

    expect(first).toBe(second);
    expect(init).toHaveBeenCalledTimes(1);
  });
});
// #endregion
