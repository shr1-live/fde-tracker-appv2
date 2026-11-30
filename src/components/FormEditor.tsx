import { useEffect, useState } from "react";
import { errText } from "../lib/useProgram";
import { programs, type Field, type FieldType, type FormKind, type Program } from "../lib/v3";
import { useUnsaved } from "../lib/unsaved";
import { Icon } from "./Icon";
import { useToast } from "./Toast";

/** The form builder: add, rename, retype, describe, require and reorder the fields of a program's daily or per-day status form. */
const TYPES: [FieldType, string][] = [["text", "Short text"], ["longtext", "Long text"], ["number", "Number (e.g. hours)"], ["rating", "Rating 1 to 5"], ["url", "Link (https)"]];
const keyFrom = (label: string, taken: Set<string>) => {
  let k = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").replace(/^[^a-z]+/, "").slice(0, 36) || "field";
  if (k.length < 2) k += "_x";
  let out = k, n = 2;
  while (taken.has(out)) out = `${k}_${n++}`;
  return out;
};

export function FormEditor({ program, form, onSaved, title: titleOverride, intro }: { program: Program; form: FormKind; onSaved: () => void; title?: string; intro?: string }) {
  const [fields, setFields] = useState<Field[]>(program.forms[form]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const saved = JSON.stringify(program.forms[form]);
  useEffect(() => setFields(program.forms[form]), [saved, form]); // reset only when the saved form really changed, so a background reload keeps your edits
  const dirty = JSON.stringify(fields) !== JSON.stringify(program.forms[form]);
  useUnsaved(`form-${form}`, dirty);
  const set = (i: number, patch: Partial<Field>) => setFields((f) => f.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: -1 | 1) => setFields((f) => { const n = [...f]; [n[i], n[i + d]] = [n[i + d]!, n[i]!]; return n; });
  const add = () => {
    const key = keyFrom("New field", new Set(fields.map((x) => x.key)));
    setFields((f) => [...f, { key, label: "New field", description: "", type: "text", required: false }]);
    setTimeout(() => (document.getElementById(`f-${form}-${key}-l`) as HTMLInputElement | null)?.select(), 0);
  };
  const save = async () => {
    if (fields.some((f) => !f.label.trim())) { setErr("Every field needs a name."); return; }
    setBusy(true); setErr("");
    try { await programs.saveForm(program.id, form, fields.map((f) => ({ ...f, label: f.label.trim(), description: f.description?.trim() || null }))); toast.success("Form saved. Everyone sees the new fields now."); onSaved(); }
    catch (e) { toast.error(errText(e)); } finally { setBusy(false); }
  };
  const title = titleOverride ?? (form === "daily" ? "Daily status form" : "Program status form (per day)");
  const pid = `f-${form}`;
  return (
    <section className="card" aria-labelledby={pid}>
      <div className="card-head"><div><h2 id={pid} className="card-title">{title}</h2>
        <p className="meta">{intro ?? (form === "daily" ? "What everyone fills in at the end of each working day." : "What everyone fills in for each day of the plan.")} The description shows when people press (i) next to the field. Removing a field hides it; answers already given are kept.</p></div></div>
      <ol className="fedit">
        {fields.map((f, i) => (
          <li key={f.key} className="fitem">
            <span className="fitem-num" aria-hidden="true">{i + 1}</span>
            <div className="grow">
              <div className="grid-2">
                <div className="field"><label htmlFor={`${pid}-${f.key}-l`}>Field name</label><input id={`${pid}-${f.key}-l`} maxLength={80} value={f.label} onChange={(e) => set(i, { label: e.target.value })} /></div>
                <div className="field"><label htmlFor={`${pid}-${f.key}-t`}>Type</label><div className="select-wrap"><select id={`${pid}-${f.key}-t`} value={f.type} onChange={(e) => set(i, { type: e.target.value as FieldType })}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>
              </div>
              <div className="field"><label htmlFor={`${pid}-${f.key}-d`}>Description <span className="hint">shown on the (i) button</span></label>
                <textarea id={`${pid}-${f.key}-d`} rows={2} maxLength={400} value={f.description ?? ""} onChange={(e) => set(i, { description: e.target.value })} /></div>
              <div className="fitem-foot">
                <label className="check"><input type="checkbox" checked={f.required} onChange={(e) => set(i, { required: e.target.checked })} />Required</label>
                <span className="grow" />
                <button type="button" className="iconbtn flip" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${f.label} up`} title="Move up"><Icon name="down" size={16} /></button>
                <button type="button" className="iconbtn" disabled={i === fields.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${f.label} down`} title="Move down"><Icon name="down" size={16} /></button>
                <button type="button" className="btn ghost sm danger-text" disabled={fields.length === 1} onClick={() => setFields((x) => x.filter((_, j) => j !== i))}><Icon name="trash" size={14} />Remove<span className="sr"> {f.label}</span></button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {err && <p className="field-error" role="alert">{err}</p>}
      <div className="card-foot">
        <button type="button" className="btn secondary" onClick={add} disabled={fields.length >= 20}><Icon name="plus" size={16} />Add a field</button>
        <span className="grow" />
        {dirty && <span className="meta unsaved"><span className="dot" aria-hidden="true" />Unsaved changes</span>}
        <button type="button" className="btn" onClick={save} disabled={busy}>{busy ? "Saving" : "Save form"}</button>
      </div>
    </section>
  );
}
