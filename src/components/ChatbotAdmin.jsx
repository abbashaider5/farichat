import { useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";

function move(list, index, dir) {
  const next = [...list];
  const swap = index + dir;
  if (swap < 0 || swap >= next.length) return list;
  [next[index], next[swap]] = [next[swap], next[index]];
  return next;
}

export default function ChatbotAdmin({ tab, settings, busy, onSave, onTest }) {
  const [edit, setEdit] = useState(settings);
  if (!edit) return <p className="empty">Loading chatbot settings…</p>;
  const set = (patch) => setEdit({ ...edit, ...patch });
  if (tab === "Google Sheet") {
    const sheetId = (edit.sheet.sheetId || "")
      .replace(/^https:\/\/docs\.google\.com\/spreadsheets\/d\//, "")
      .replace(/\/.*$/, "");
    const script = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var book = SpreadsheetApp.openById(${JSON.stringify(sheetId)} || data.sheetId || SpreadsheetApp.getActive().getId());
  var tab = book.getSheetByName(${JSON.stringify(edit.sheet.tab || "Leads")}) || book.insertSheet(${JSON.stringify(edit.sheet.tab || "Leads")});
  if (tab.getLastRow() === 0) tab.appendRow(["Name","Phone","Email","Requirement","Date/Time","Summary","Lead Source","Session ID","Form Type"]);
  tab.appendRow([data.name||"", data.phone||"", data.email||"", data.requirement||"", data.datetime||"", data.summary||"", data.source||"", data.session||"", data.formType||data.source||""]);
  return ContentService.createTextOutput(JSON.stringify({success:true})).setMimeType(ContentService.MimeType.JSON);
}`;
    return (
      <div className="stack">
        <article className="padding stack">
          <div className="row">
            <h2>Connect Google Sheet</h2>
            <em className={edit.sheet.url ? "" : "wait"}>
              {edit.sheet.url ? "Connected" : "Not connected"}
            </em>
          </div>
          <p>
            Three simple steps. No paid plugin is required. Lead Form and Quote
            Form rows go into this same sheet. The Form Type column shows which
            form the visitor filled.
          </p>
          <ol className="guide">
            <li>Paste your Google Sheet URL and tab name, then save.</li>
            <li>Copy the ready script, open Apps Script in that sheet, paste it, and deploy as a web app.</li>
            <li>Paste the web app URL below and click Test Connection.</li>
          </ol>
          <label>
            Google Sheet URL
            <input
              value={edit.sheet.sheetId}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              onChange={(e) =>
                set({ sheet: { ...edit.sheet, sheetId: e.target.value } })
              }
            />
          </label>
          <label>
            Tab name
            <input
              value={edit.sheet.tab}
              onChange={(e) =>
                set({ sheet: { ...edit.sheet, tab: e.target.value } })
              }
            />
          </label>
          <button
            className="primary"
            disabled={busy}
            onClick={() => onSave(edit)}
          >
            Save sheet <ArrowRight />
          </button>
        </article>
        <article className="padding stack">
          <h2>Ready Apps Script</h2>
          <p>
            In the sheet, open Extensions → Apps Script, replace the default
            code with this script, then Deploy → New deployment → Web app.
            Execute as yourself and allow access to anyone.
          </p>
          <pre>{script}</pre>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(script)}
          >
            Copy script
          </button>
          {sheetId && (
            <a
              className="link-btn"
              href={"https://docs.google.com/spreadsheets/d/" + sheetId}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Google Sheet
            </a>
          )}
        </article>
        <article className="padding stack">
          <h2>Finish connection</h2>
          <label>
            Web app URL
            <input
              value={edit.sheet.url}
              placeholder="https://script.google.com/macros/s/.../exec"
              onChange={(e) =>
                set({ sheet: { ...edit.sheet, url: e.target.value } })
              }
            />
          </label>
          <button
            className="primary"
            disabled={busy}
            onClick={() => onSave(edit)}
          >
            Save connection <ArrowRight />
          </button>
          <button disabled={busy} onClick={() => onTest(edit)}>
            Test Connection
          </button>
        </article>
      </div>
    );
  }
  const forms = edit.forms || {
    active: "lead",
    lead: edit.form,
    quote: edit.form,
  };
  const setForms = (patch) => set({ forms: { ...forms, ...patch } });
  const setForm = (kind, patch) =>
    setForms({ [kind]: { ...forms[kind], ...patch } });
  if (tab === "Form Settings")
    return (
      <article className="padding stack">
        <h2>Form Settings</h2>
        <p>
          Only one form is active in chat. Switch here and save. New chats pick
          up the change immediately.
        </p>
        <label>
          Active form
          <select
            value={forms.active === "quote" ? "quote" : "lead"}
            onChange={(e) => setForms({ active: e.target.value })}
          >
            <option value="lead">Lead Form — required before chat continues</option>
            <option value="quote">Quote Form — shown when price or a quote is asked</option>
          </select>
        </label>
        {forms.active === "quote" && (
          <label>
            Quote Form filling
            <select
              value={forms.quote?.required ? "required" : "optional"}
              onChange={(e) =>
                setForm("quote", { required: e.target.value === "required" })
              }
            >
              <option value="optional">
                Optional — visitors can skip the form and continue chatting
              </option>
              <option value="required">
                Required — visitors must fill the form to continue
              </option>
            </select>
          </label>
        )}
        <button className="primary" disabled={busy} onClick={() => onSave(edit)}>
          Save form settings <ArrowRight />
        </button>
      </article>
    );
  if (tab === "Lead Form" || tab === "Quote Form") {
    const kind = tab === "Quote Form" ? "quote" : "lead";
    const form = forms[kind] || {};
    const fields = form.fields || [];
    return (
      <article className="padding stack">
        <h2>{tab} Builder</h2>
        <p>
          {kind === "lead"
            ? "This form is the condition to start chat. Visitors cannot skip it."
            : "This form appears when a visitor asks for a price or a quote. Fari never shares prices."}
        </p>
        <label>
          Heading
          <input
            value={form.title || ""}
            onChange={(e) => setForm(kind, { title: e.target.value })}
          />
        </label>
        <label>
          Sub-heading
          <input
            value={form.subtitle || ""}
            onChange={(e) => setForm(kind, { subtitle: e.target.value })}
          />
        </label>
        <label>
          Submit button text
          <input
            value={form.submit || ""}
            onChange={(e) => setForm(kind, { submit: e.target.value })}
          />
        </label>
        {kind === "lead" ? (
          <label>
            When to show the Lead Form
            <select
              value={form.trigger === "start" ? "start" : "after_first"}
              onChange={(e) => setForm("lead", { trigger: e.target.value })}
            >
              <option value="start">As soon as chat opens</option>
              <option value="after_first">After the first visitor message</option>
            </select>
          </label>
        ) : (
          <label>
            Quote Form Required
            <select
              value={form.required ? "required" : "optional"}
              onChange={(e) =>
                setForm("quote", { required: e.target.value === "required" })
              }
            >
              <option value="optional">
                Off — visitors can skip and continue chatting
              </option>
              <option value="required">
                On — visitors must fill the form to continue
              </option>
            </select>
          </label>
        )}
        {fields.map((field, i) => (
          <div className="builder" key={field.id + i}>
            <div className="pair">
              <label>
                Field label
                <input
                  value={field.label}
                  onChange={(e) => {
                    const next = [...fields];
                    next[i] = { ...field, label: e.target.value };
                    setForm(kind, { fields: next });
                  }}
                />
              </label>
              <label>
                Field type
                <select
                  value={field.type}
                  onChange={(e) => {
                    const next = [...fields];
                    next[i] = { ...field, type: e.target.value };
                    setForm(kind, { fields: next });
                  }}
                >
                  <option value="text">Text</option>
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                  <option value="textarea">Textarea</option>
                  <option value="dropdown">Dropdown</option>
                </select>
              </label>
            </div>
            <label>
              Placeholder
              <input
                value={field.placeholder}
                onChange={(e) => {
                  const next = [...fields];
                  next[i] = { ...field, placeholder: e.target.value };
                  setForm(kind, { fields: next });
                }}
              />
            </label>
            {field.type === "dropdown" && (
              <label>
                Dropdown options, one per line
                <textarea
                  rows="3"
                  value={(field.options || []).join("\n")}
                  onChange={(e) => {
                    const next = [...fields];
                    next[i] = {
                      ...field,
                      options: e.target.value.split("\n"),
                    };
                    setForm(kind, { fields: next });
                  }}
                />
              </label>
            )}
            <label className="inline">
              <input
                type="checkbox"
                checked={!!field.required}
                onChange={(e) => {
                  const next = [...fields];
                  next[i] = { ...field, required: e.target.checked };
                  setForm(kind, { fields: next });
                }}
              />
              Required
            </label>
            <div className="row">
              <button
                type="button"
                onClick={() => setForm(kind, { fields: move(fields, i, -1) })}
              >
                Move up
              </button>
              <button
                type="button"
                onClick={() => setForm(kind, { fields: move(fields, i, 1) })}
              >
                Move down
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm(kind, { fields: fields.filter((_, n) => n !== i) })
                }
              >
                <Trash2 />
                Remove
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            setForm(kind, {
              fields: [
                ...fields,
                {
                  id: "field" + Date.now(),
                  label: "New field",
                  type: "text",
                  required: false,
                  placeholder: "",
                  options: [],
                },
              ],
            })
          }
        >
          <Plus />
          Add field
        </button>
        <button className="primary" disabled={busy} onClick={() => onSave(edit)}>
          Save {tab.toLowerCase()} <ArrowRight />
        </button>
      </article>
    );
  }
  return (
    <article className="padding stack">
      <h2>Chatbot Settings</h2>
      <div className="pair">
        <label>
          Chatbot name
          <input
            value={edit.bot}
            onChange={(e) => set({ bot: e.target.value })}
          />
        </label>
        <label>
          Personality / tone
          <select
            value={edit.tone}
            onChange={(e) => set({ tone: e.target.value })}
          >
            <option value="friendly">Friendly</option>
            <option value="professional">Professional</option>
            <option value="concise">Concise</option>
            <option value="warm">Warm</option>
          </select>
        </label>
      </div>
      <label>
        Welcome / greeting message
        <input
          value={edit.greeting}
          onChange={(e) => set({ greeting: e.target.value })}
        />
      </label>
      <label>
        System prompt / knowledge rules
        <textarea
          rows="7"
          value={edit.systemPrompt}
          onChange={(e) => set({ systemPrompt: e.target.value })}
        />
      </label>
      <label>
        Message when a visitor asks for a price
        <textarea
          rows="3"
          value={edit.priceMessage}
          onChange={(e) => set({ priceMessage: e.target.value })}
        />
      </label>
      <label>
        Thank you message after the form
        <input
          value={edit.thanksMessage}
          onChange={(e) => set({ thanksMessage: e.target.value })}
        />
      </label>
      <label>
        Message after End Chat
        <input
          value={edit.endMessage}
          onChange={(e) => set({ endMessage: e.target.value })}
        />
      </label>
      <label className="inline">
        <input
          type="checkbox"
          checked={edit.tagsEnabled}
          onChange={(e) => set({ tagsEnabled: e.target.checked })}
        />
        Show quick tags in chat
      </label>
      {edit.tags.map((tag, i) => (
        <div className="builder" key={tag.id}>
          <div className="pair">
            <label>
              Tag text
              <input
                value={tag.text}
                onChange={(e) => {
                  const tags = [...edit.tags];
                  tags[i] = { ...tag, text: e.target.value };
                  set({ tags });
                }}
              />
            </label>
            <label>
              Message sent on click
              <input
                value={tag.message}
                onChange={(e) => {
                  const tags = [...edit.tags];
                  tags[i] = { ...tag, message: e.target.value };
                  set({ tags });
                }}
              />
            </label>
          </div>
          <div className="row">
            <button type="button" onClick={() => set({ tags: move(edit.tags, i, -1) })}>
              Move up
            </button>
            <button type="button" onClick={() => set({ tags: move(edit.tags, i, 1) })}>
              Move down
            </button>
            <button
              type="button"
              onClick={() => set({ tags: edit.tags.filter((_, n) => n !== i) })}
            >
              <Trash2 />
              Delete
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          set({
            tags: [
              ...edit.tags,
              { id: "tag" + Date.now(), text: "New tag", message: "Tell me more" },
            ],
          })
        }
      >
        <Plus />
        Add tag
      </button>
      <button className="primary" disabled={busy} onClick={() => onSave(edit)}>
        Save chatbot settings <ArrowRight />
      </button>
    </article>
  );
}
