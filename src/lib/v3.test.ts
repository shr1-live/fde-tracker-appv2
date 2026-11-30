import { describe, expect, it, vi } from "vitest";
import { checkValues, cleanValues, type Field, type FieldType, type Values } from "./v3";

vi.mock("./api", () => ({
  apiJson: vi.fn(),
  apiForm: vi.fn(),
  apiBlob: vi.fn(),
}));

const field = (key: string, type: FieldType, required = false): Field => ({
  key,
  label: key,
  description: null,
  type,
  required,
});

describe("checkValues", () => {
  it("reports missing required fields only when enforced", () => {
    const fields = [field("name", "text", true)];
    expect(checkValues(fields, {}, true)).toEqual({ name: "Required" });
    expect(checkValues(fields, {}, false)).toEqual({});
  });

  it("treats whitespace as a missing required value", () => {
    expect(checkValues([field("name", "text", true)], { name: "   " }, true)).toEqual({ name: "Required" });
  });

  it("enforces text length limits", () => {
    const fields = [field("text", "text")];
    expect(checkValues(fields, { text: "a".repeat(500) }, true)).toEqual({});
    expect(checkValues(fields, { text: "a".repeat(501) }, true)).toEqual({ text: "At most 500 characters" });
  });

  it("enforces longtext length limits", () => {
    const fields = [field("notes", "longtext")];
    expect(checkValues(fields, { notes: "a".repeat(4000) }, true)).toEqual({});
    expect(checkValues(fields, { notes: "a".repeat(4001) }, true)).toEqual({ notes: "At most 4000 characters" });
  });

  it("accepts numbers inside the allowed range", () => {
    const fields = [field("hours", "number")];
    expect(checkValues(fields, { hours: 0 }, true)).toEqual({});
    expect(checkValues(fields, { hours: 1000 }, true)).toEqual({});
  });

  it("rejects numbers outside the allowed range", () => {
    const fields = [field("hours", "number")];
    const message = { hours: "A number from 0 to 1000" };
    expect(checkValues(fields, { hours: -1 }, true)).toEqual(message);
    expect(checkValues(fields, { hours: 1001 }, true)).toEqual(message);
    expect(checkValues(fields, { hours: "nope" }, true)).toEqual(message);
  });

  it("enforces rating range and integers", () => {
    const fields = [field("score", "rating")];
    expect(checkValues(fields, { score: 1 }, true)).toEqual({});
    expect(checkValues(fields, { score: 5 }, true)).toEqual({});
    const message = { score: "Choose 1 to 5" };
    expect(checkValues(fields, { score: 0 }, true)).toEqual(message);
    expect(checkValues(fields, { score: 6 }, true)).toEqual(message);
    expect(checkValues(fields, { score: 2.5 }, true)).toEqual(message);
  });

  it("accepts only https urls", () => {
    const fields = [field("link", "url")];
    expect(checkValues(fields, { link: "https://example.com/path?x=1" }, true)).toEqual({});
    const message = { link: "A link starting with https://" };
    expect(checkValues(fields, { link: "http://example.com" }, true)).toEqual(message);
    expect(checkValues(fields, { link: "javascript:alert(1)" }, true)).toEqual(message);
    expect(checkValues(fields, { link: "example.com" }, true)).toEqual(message);
  });

  it("enforces url length", () => {
    const fields = [field("link", "url")];
    expect(checkValues(fields, { link: "https://ab" }, true)).toEqual({ link: "A link starting with https://" });
    expect(checkValues(fields, { link: "https://abc" }, true)).toEqual({});
  });

  it("ignores values without a field", () => {
    expect(checkValues([], { link: "http://example.com" }, true)).toEqual({});
  });

  it("collects errors from several fields", () => {
    const fields = [field("name", "text", true), field("hours", "number"), field("link", "url")];
    const values: Values = { name: "", hours: 2000, link: "http://example.com" };
    expect(checkValues(fields, values, true)).toEqual({
      name: "Required",
      hours: "A number from 0 to 1000",
      link: "A link starting with https://",
    });
  });
});

describe("cleanValues", () => {
  it("drops undefined and empty values, trims text", () => {
    const fields = [field("a", "text"), field("b", "longtext")];
    expect(cleanValues(fields, { a: "  hello  ", b: "   " })).toEqual({ a: "hello" });
  });

  it("converts number and rating strings to numbers", () => {
    const fields = [field("n", "number"), field("r", "rating")];
    expect(cleanValues(fields, { n: "12.5", r: "4" })).toEqual({ n: 12.5, r: 4 });
  });

  it("keeps zero as a number", () => {
    expect(cleanValues([field("n", "number")], { n: 0 })).toEqual({ n: 0 });
  });

  it("ignores values without a field", () => {
    expect(cleanValues([field("a", "text")], { a: "x", b: "y" })).toEqual({ a: "x" });
  });

  it("does not convert url fields", () => {
    expect(cleanValues([field("u", "url")], { u: "  https://example.com  " })).toEqual({ u: "https://example.com" });
  });
});
