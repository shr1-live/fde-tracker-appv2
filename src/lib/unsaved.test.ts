import { describe, expect, it } from "vitest";
import { sameValues } from "./unsaved";

describe("sameValues", () => {
  it("compares identical values", () => {
    expect(sameValues({ a: "1", b: 2 }, { a: "1", b: 2 })).toBe(true);
  });

  it("ignores undefined and null values", () => {
    expect(sameValues({ a: "x", b: undefined, c: null }, { a: "x" })).toBe(true);
  });

  it("ignores empty and whitespace-only strings", () => {
    expect(sameValues({ a: "  ", b: "", c: "x" }, { c: "x" })).toBe(true);
  });

  it("trims values before comparing", () => {
    expect(sameValues({ a: "  x  " }, { a: "x" })).toBe(true);
  });

  it("ignores key order", () => {
    expect(sameValues({ a: "1", b: "2" }, { b: "2", a: "1" })).toBe(true);
  });

  it("detects changed values", () => {
    expect(sameValues({ a: "x" }, { a: "y" })).toBe(false);
  });

  it("detects added non-empty keys", () => {
    expect(sameValues({ a: "x" }, { a: "x", b: "y" })).toBe(false);
  });

  it("detects numeric differences", () => {
    expect(sameValues({ a: 1 }, { a: 2 })).toBe(false);
  });
});
