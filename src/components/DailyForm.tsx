import { parse, addDays, mondayOf, weekend, fmt } from "../lib/dates";
import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { errText, useProgram } from "../lib/useProgram";
import { canManage, checkValues, cleanValues, isoDay, programs, status, type DailyEntry, type Member, type Program, type Values } from "../lib/v3";
import { hasUnsaved, sameValues, useUnsaved } from "../lib/unsaved";
import { useMe } from "../lib/useRole";
import { ProgramHeader } from "./ProgramHeader";
import { FormFields } from "./FormFields";
import { FormEditor } from "./FormEditor";
import { Linkified } from "./Linkified";
import { Chip } from "./Chip";
import { Icon } from "./Icon";
import { Avatar } from "./Avatar";
import { EmptyState, ErrorState, PageSkeleton } from "./States";
import { useConfirm } from "./Confirm";
import { useToast } from "./Toast";

// ---- dates (local time, yyyy-mm-dd)
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MIN_DAY = "2020-01-06";

type Mode = "fill" | "responses" | "edit";

/** Previous and next day, a date picker and "Today": shared by Fill in and Responses. */
function DayNav({ date, today, maxDay, onPick }: { date: string; today: string; maxDay: string; onPick: (d: string) => void }) {
  return (
    <div className="ts-nav df-nav">
      <button type="button" className="iconbtn bordered" aria-label="Previous day" disabled={addDays(date, -1) < MIN_DAY} onClick={() => onPick(addDays(date, -1))}><Icon name="left" size={16} /></button>
      <span className="ts-range">{fmt(date, { weekday: "long", day: "numeric", month: "short", year: "numeric" })}</span>
      <button type="button" className="iconbtn bordered" aria-label="Next day" disabled={addDays(date, 1) > maxDay} onClick={() => onPick(addDays(date, 1))}><Icon name="right" size={16} /></button>
      <label className="ts-pick" title="Pick a date">
        <span className="sr">Pick a date</span><Icon name="calendar" size={18} />
        <input type="date" min={MIN_DAY} max={maxDay} value={date} onChange={(e) => e.target.value && e.target.value <= maxDay && onPick(e.target.value)} />
      </label>
      {date !== today && <button type="button" className="btn ghost sm" onClick={() => onPick(today)}>Today</button>}
    </div>
  );
}

/** Your own answers for one day: the form the coordinator built, a week strip that shows which days are filled in. */
function FillIn({ program, date, today, maxDay, onDate, dirtyRef, meId, meReady }: {
  program: Program; date: string; today: string; maxDay: string; onDate: (d: string) => void; dirtyRef: MutableRefObject<boolean>; meId?: string; meReady: boolean;
}) {
  const fields = program.forms.daily;
  const confirm = useConfirm();
  const toast = useToast();
  const week = mondayOf(date);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(week, i)), [week]);
  const [entries, setEntries] = useState<Map<string, Values> | null>(null);
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [loadErr, setLoadErr] = useState("");

  const seq = useRef(0); // only the newest request may write, so a slow earlier week cannot overwrite a later one
  const load = useCallback(async () => {
    if (!meId) return; // without my id the API would return everyone's entries
    const mine = ++seq.current;
    setLoadErr("");
    try {
      const r = await status.daily(program.id, { user_id: meId, from: week, to: addDays(week, 6) }); // only my own, even for a coordinator
      if (mine === seq.current) setEntries(new Map(r.filter((e) => e.user_id === meId).map((e) => [e.on_date, e.values])));
    } catch (e) { if (mine === seq.current) setLoadErr(errText(e, "Could not load your daily status.")); }
  }, [program.id, week, meId]);
  useEffect(() => { setEntries(null); void load(); return () => { seq.current++; }; }, [load]);
  useEffect(() => { if (entries) { setValues(entries.get(date) ?? {}); setErrors({}); } }, [entries, date]);

  const savedValues = entries?.get(date) ?? {};
  const dirty = !!entries && !sameValues(values, savedValues);
  useUnsaved("daily-form", dirty);
  dirtyRef.current = dirty;

  const change = async (d: string) => {
    if (d === date) return;
    if (dirty && !(await confirm({ title: "Leave this day without saving?", body: "Your answers for this day are not saved yet.", confirm: "Leave day", cancel: "Stay" }))) return;
    onDate(d);
  };
  const save = async () => {
    const errs = checkValues(fields, values, true);
    setErrors(errs);
    if (Object.keys(errs).length) { toast.error("Fill in the marked fields."); return; }
    setBusy(true);
    try {
      const e = await status.saveDaily(program.id, date, cleanValues(fields, values));
      setEntries((m) => new Map(m ?? []).set(date, e.values));
      window.dispatchEvent(new Event("fde:daily-saved")); // the bell drops the reminder for this day
      toast.success(`Daily status saved for ${fmt(date, { weekday: "long", day: "numeric", month: "short" })}.`);
    } catch (e) { toast.error(errText(e)); } finally { setBusy(false); }
  };

  const startsOn = program.starts_on ?? "2020-01-01";
  const missing = (d: string) => !!entries && !weekend(d) && d < today && d >= startsOn && !entries.has(d);

  if (fields.length === 0) return <EmptyState icon="list" title="No daily form yet">{canManage(program.my_role) ? "You have not built the daily form yet. Open Edit form to add the questions." : "Your coordinator has not set up what to fill in each day."}</EmptyState>;
  return (
    <section className="card df-card" aria-label="Daily status form">
      <div className="df-top">
        <DayNav date={date} today={today} maxDay={maxDay} onPick={(d) => void change(d)} />
        <span role="status">{entries?.has(date) && !dirty ? <Chip tone="ok">Filled in</Chip> : dirty ? <span className="meta unsaved"><span className="dot" aria-hidden="true" />Unsaved changes</span> : <Chip tone="none">Not filled in yet</Chip>}</span>
      </div>
      <div className="ts-day-strip" role="group" aria-label="Days of this week">
        {days.map((d) => (
          <button key={d} type="button" className={"ts-day-chip" + (missing(d) ? " missing" : entries?.has(d) ? " filled" : "")} aria-label={fmt(d, { weekday: "long", day: "numeric", month: "long" }) + (entries?.has(d) ? ", done" : missing(d) ? ", missing" : "")} aria-pressed={d === date} disabled={d > maxDay} onClick={() => void change(d)}>
            <span className="ts-dow">{fmt(d, { weekday: "short" })}</span><span className="ts-date">{fmt(d, { day: "numeric" })}</span>
            <span className="ts-chip-h">{entries?.has(d) ? "Done" : missing(d) ? "Missing" : " "}</span>
          </button>
        ))}
      </div>
      {!meId && meReady ? <ErrorState title="Could not load your account" message="Reload the page and try again." onRetry={() => window.location.reload()} />
        : loadErr ? <ErrorState title="Could not load your daily status" message={loadErr} onRetry={() => void load()} />
        : !entries ? <div className="ts-loading" role="status">Loading your daily status</div>
        : (
          <div className="df-form">
            <FormFields fields={fields} values={values} onChange={(v) => { setValues(v); if (Object.keys(errors).length) setErrors({}); }} errors={errors} idPrefix="df" disabled={busy} />
            <div className="row">
              <button type="button" className="btn" disabled={busy || !dirty} onClick={() => void save()}>{busy ? "Saving" : entries.has(date) ? "Save changes" : "Save daily status"}</button>
              <span className="meta">You can fill in today, or go back to a day you missed.</span>
            </div>
          </div>
        )}
    </section>
  );
}

/** Coordinators and the admin: who filled in the form on a day, and what they wrote. */
function Responses({ program, date, today, maxDay, onDate }: { program: Program; date: string; today: string; maxDay: string; onDate: (d: string) => void }) {
  const fields = program.forms.daily;
  const [people, setPeople] = useState<Member[] | null>(null);
  const [entries, setEntries] = useState<DailyEntry[] | null>(null);
  const [err, setErr] = useState("");
  const seq = useRef(0);
  const load = useCallback(async () => {
    const mine = ++seq.current;
    setErr(""); setEntries(null);
    try {
      const [m, e] = await Promise.all([programs.members(program.id), status.daily(program.id, { from: date, to: date })]);
      if (mine === seq.current) { setPeople(m.members); setEntries(e); }
    } catch (x) { if (mine === seq.current) setErr(errText(x, "Could not load the responses.")); }
  }, [program.id, date]);
  useEffect(() => { void load(); return () => { seq.current++; }; }, [load]);
  const byUser = new Map((entries ?? []).map((e) => [e.user_id, e]));
  const filled = (people ?? []).filter((p) => byUser.has(p.user_id)).length;
  return (
    <section className="card df-card" aria-label="Responses">
      <div className="df-top">
        <DayNav date={date} today={today} maxDay={maxDay} onPick={onDate} />
        {people && entries && <Chip tone={filled === people.length && people.length > 0 ? "ok" : "info"}>{filled} of {people.length} filled in</Chip>}
      </div>
      {err ? <ErrorState title="Could not load the responses" message={err} onRetry={() => void load()} />
        : !people || !entries ? <div className="ts-loading" role="status">Loading the responses</div>
        : people.length === 0 ? <EmptyState icon="users" title="Nobody in this program yet">Invite people on Manage; their answers show up here.</EmptyState>
        : (
          <div className="pg-table-wrap" role="region" aria-label={`Responses for ${date}`} tabIndex={0}>
            <table className="pg-table df-table">
              <thead><tr><th scope="col">Person</th>{fields.map((f) => <th key={f.key} scope="col">{f.label}</th>)}</tr></thead>
              <tbody>
                {people.map((p) => {
                  const e = byUser.get(p.user_id);
                  return (
                    <tr key={p.user_id}>
                      <th scope="row" className="df-person"><Avatar name={p.name} size="sm" /><span>{p.name}</span></th>
                      {e ? fields.map((f) => <td key={f.key}><Linkified text={String(e.values[f.key] ?? "")} /></td>)
                        : <td colSpan={Math.max(fields.length, 1)}>{weekend(date) ? <Chip tone="none">Weekend, nothing expected</Chip> : <Chip tone="warn">Not filled in</Chip>}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      <p className="meta df-note">Older days and a download are in Reports.</p>
    </section>
  );
}

/** The daily status form: members fill it in, coordinators and the admin build it (like a Google Form) and read the responses. */
export function DailyFormPage({ tabs }: { tabs: ReactNode }) {
  const { pid = "" } = useParams();
  const [sp, setSp] = useSearchParams();
  const { program, error, reload } = useProgram(pid);
  const { me, ready } = useMe();
  const confirm = useConfirm();
  const dirtyRef = useRef(false);
  const today = isoDay(new Date());
  const maxDay = addDays(today, 1);
  const asked = sp.get("date");
  const date = asked && ISO.test(asked) && isoDay(parse(asked)) === asked && asked <= maxDay && asked >= MIN_DAY ? asked : today; // round trip rejects 2025-02-31

  if (error) return <div className="content"><ErrorState title="Could not open this program" message={error} onRetry={reload} /></div>;
  if (!program) return <div className="content"><PageSkeleton /></div>;

  const role = program.my_role;
  const manager = canManage(role);
  const fills = role === "member" || role === "coordinator"; // the admin has no daily status of their own
  const want = sp.get("mode");
  const mode: Mode = want === "edit" && manager ? "edit" : want === "responses" && manager ? "responses" : fills ? "fill" : "responses";
  const patch = (p: Record<string, string | null>) => setSp((cur) => { const n = new URLSearchParams(cur); for (const [k, v] of Object.entries(p)) { if (v === null) n.delete(k); else n.set(k, v); } return n; }, { replace: true });
  const setMode = async (m: Mode) => {
    if (m === mode) return;
    if ((dirtyRef.current || hasUnsaved()) && !(await confirm({ title: "Leave without saving?", body: "You have changes that are not saved yet.", confirm: "Leave", cancel: "Stay" }))) return;
    dirtyRef.current = false;
    patch({ mode: m === "fill" ? null : m });
  };
  const setDate = (d: string) => patch({ date: d === today ? null : d });

  const intro = mode === "fill" ? "Fill in the daily form for a day. Your coordinator decides what it asks."
    : mode === "responses" ? "See who filled in the daily form on a day, and what they wrote."
    : "Build the form your people fill in each day, like a Google Form. Change it whenever you want.";
  return (
    <div className="content wide-page">
      <ProgramHeader program={program} page="Daily status" intro={intro} />
      {tabs}
      {manager && (
        <div className="seg df-modes" role="group" aria-label="What to do">
          {fills && <button type="button" aria-pressed={mode === "fill"} onClick={() => void setMode("fill")}><Icon name="edit" size={16} />Fill in</button>}
          <button type="button" aria-pressed={mode === "responses"} onClick={() => void setMode("responses")}><Icon name="users" size={16} />Responses</button>
          <button type="button" aria-pressed={mode === "edit"} onClick={() => void setMode("edit")}><Icon name="manage" size={16} />Edit form</button>
        </div>
      )}
      {mode === "fill" && <FillIn program={program} date={date} today={today} maxDay={maxDay} onDate={setDate} dirtyRef={dirtyRef} meId={me?.id} meReady={ready} />}
      {mode === "responses" && <Responses program={program} date={date} today={today} maxDay={maxDay} onDate={setDate} />}
      {mode === "edit" && (
        <div className="stack-lg">
          <FormEditor program={program} form="daily" onSaved={reload} title="Daily status form"
            intro="The questions your people answer each day. Add, reorder or remove them whenever you want; answers already given are kept." />
          <section className="card df-preview" aria-label="How members see the form">
            <div className="card-head"><div><h2 className="card-title">How members see it</h2><p className="meta">A preview of the form as it stands now. Save the form above to publish a change.</p></div></div>
            <FormFields fields={program.forms.daily} values={{}} onChange={() => undefined} errors={{}} idPrefix="df-preview" disabled />
          </section>
        </div>
      )}
    </div>
  );
}
