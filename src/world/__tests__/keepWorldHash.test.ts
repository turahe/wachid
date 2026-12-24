import { beforeEach, describe, expect, it } from "vitest";
import { keepWorldHash } from "../keepWorldHash";

describe("keepWorldHash", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("rewrites leftover homepage hashes to #/world", () => {
    window.history.replaceState(null, "", "/#projects");
    keepWorldHash();
    expect(window.location.hash).toBe("#/world");
  });

  it("leaves blog paths alone", () => {
    window.history.replaceState(null, "", "/blog");
    keepWorldHash();
    expect(window.location.pathname).toBe("/blog");
    expect(window.location.hash).toBe("");
  });
});
