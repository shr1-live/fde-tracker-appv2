import { describe, expect, it, vi } from "vitest";
import { addDays, fmt, mondayOf, parse, weekend } from "./dates";

vi.mock("./api", () => ({
  apiJson: vi.fn(),
  apiForm: vi.fn(),
  apiBlob: vi.fn(),
}));

describe("parse", () => {
  it("returns local midnight for an ISO day", () => {
    const d = parse("2026-03-08");
    expect([
      d.getFullYear(), d.getMonth(), d.getDate(),
      d.getHours(), d.getMinutes(), d.getSeconds(),
    ]).toEqual([2026, 2, 8, 0, 0, 0]);
  });
});

describe("addDays", () => {
  it("crosses a month end", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
  });

  it("crosses a year end", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("crosses back over a year start", () => {
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("keeps local midnight across spring DST", () => {
    expect(parse("2026-03-08").getTimezoneOffset()).not.toBe(parse("2026-03-09").getTimezoneOffset());
    expect(addDays("2026-03-08", 1)).toBe("2026-03-09");
    const d = parse(addDays("2026-03-08", 1));
    expect([d.getHours(), d.getMinutes()]).toEqual([0, 0]);
  });

  it("keeps local midnight across fall DST", () => {
    expect(parse("2026-10-31").getTimezoneOffset()).not.toBe(parse("2026-11-02").getTimezoneOffset());
    expect(addDays("2026-10-31", 2)).toBe("2026-11-02");
    const d = parse(addDays("2026-10-31", 2));
    expect([d.getHours(), d.getMinutes()]).toEqual([0, 0]);
  });
});

describe("mondayOf", () => {
  it("keeps a Monday", () => {
    expect(mondayOf("2026-03-09")).toBe("2026-03-09");
  });

  it("moves a Sunday back to the previous Monday", () => {
    expect(mondayOf("2026-03-08")).toBe("2026-03-02");
  });

  it("moves a midweek day back to its Monday", () => {
    expect(mondayOf("2026-03-11")).toBe("2026-03-09");
  });

  it("crosses a year boundary", () => {
    expect(mondayOf("2027-01-01")).toBe("2026-12-28");
  });
});

describe("weekend", () => {
  it("marks Saturday and Sunday", () => {
    expect(weekend("2026-03-07")).toBe(true);
    expect(weekend("2026-03-08")).toBe(true);
  });

  it("rejects weekdays", () => {
    expect(weekend("2026-03-09")).toBe(false);
    expect(weekend("2026-03-13")).toBe(false);
  });
});

describe("fmt", () => {
  it("formats the local day with the given options", () => {
    const options: Intl.DateTimeFormatOptions = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    expect(fmt("2026-03-08", options)).toBe(new Intl.DateTimeFormat(undefined, options).format(new Date(2026, 2, 8)));
  });

  it("uses local midnight, not UTC midnight", () => {
    const options: Intl.DateTimeFormatOptions = { weekday: "long" };
    const local = new Intl.DateTimeFormat(undefined, options).format(new Date(2026, 2, 8));
    const utc = new Intl.DateTimeFormat(undefined, options).format(new Date(Date.UTC(2026, 2, 8)));
    expect(local).not.toBe(utc);
    expect(fmt("2026-03-08", options)).toBe(local);
  });
});
