import { isoDay } from "./v3";

// Local-time calendar helpers (yyyy-mm-dd), shared by the daily form and the hours log.
export const parse = (iso: string) => new Date(iso + "T00:00:00");
export const addDays = (iso: string, n: number) => { const d = parse(iso); d.setDate(d.getDate() + n); return isoDay(d); };
export const mondayOf = (iso: string) => addDays(iso, -((parse(iso).getDay() + 6) % 7));
export const weekend = (iso: string) => { const g = parse(iso).getDay(); return g === 0 || g === 6; };
export const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => parse(iso).toLocaleDateString(undefined, o);
