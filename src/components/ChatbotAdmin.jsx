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
  if (tab.getLastRow() === 0) tab.appendRow(["Name","Phone","Email","Requirement","Date/Time","Summary","Lead Source","Session ID"]);
  tab.appendRow([data.name||"", data.phone||"", data.email||"", data.requirement||"", data.datetime||"", data.summary||"", data.source||"", data.session||""]);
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
            Three simple steps. No paid plugin is required. Leads go straight
            into your sheet after you deploy the free Apps Script.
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
  if (tab === "Lead Form")
    return (
      <article className="padding stack">
        <h2>Lead Form Builder</h2>
        <label>
          Form title
          <input
            value={edit.form.title}
            onChange={(e) =>
              set({ form: { ...edit.form, title: e.target.value } })
            }
          />
        </label>
        <label>
          Submit button text
          <input
            value={edit.form.submit}
            onChange={(e) =>
              set({ form: { ...edit.form, submit: e.target.value } })
            }
          />
        </label>
        <label>
          When to show the form
          <select
            value={edit.form.trigger}
            onChange={(e) =>
              set({ form: { ...edit.form, trigger: e.target.value } })
            }
          >
            <option value="start">As soon as chat starts</option>
            <option value="after_first">After the first visitor message</option>
            <option value="price">Only when price or a quote is asked</option>
          </select>
        </label>
        <label>
          Form filling
          <select
            value={edit.form.required ? "required" : "optional"}
            onChange={(e) =>
              set({
                form: { ...edit.form, required: e.target.value === "required" },
              })
            }
          >
            <option value="optional">
              Optional — visitors can close the form and continue chatting
            </option>
            <option value="required">
              Required — visitors must fill the form to continue
            </option>
          </select>
        </label>
        {edit.form.fields.map((field, i) => (
          <div className="builder" key={field.id + i}>
            <div className="pair">
              <label>
                Field label
                <input
                  value={field.label}
                  onChange={(e) => {
                    const fields = [...edit.form.fields];
                    fields[i] = { ...field, label: e.target.value };
                    set({ form: { ...edit.form, fields } });
                  }}
                />
              </label>
              <label>
                Field type
                <select
                  value={field.type}
                  onChange={(e) => {
                    const fields = [...edit.form.fields];
                    fields[i] = { ...field, type: e.target.value };
                    set({ form: { ...edit.form, fields } });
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
                  const fields = [...edit.form.fields];
                  fields[i] = { ...field, placeholder: e.target.value };
                  set({ form: { ...edit.form, fields } });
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
                    const fields = [...edit.form.fields];
                    fields[i] = {
                      ...field,
                      options: e.target.value.split("\n"),
                    };
                    set({ form: { ...edit.form, fields } });
                  }}
                />
              </label>
            )}
            <label className="inline">
              <input
                type="checkbox"
                checked={field.required}
                onChange={(e) => {
                  const fields = [...edit.form.fields];
                  fields[i] = { ...field, required: e.target.checked };
                  set({ form: { ...edit.form, fields } });
                }}
              />
              Required
            </label>
            <div className="row">
              <button
                type="button"
                onClick={() =>
                  set({
                    form: { ...edit.form, fields: move(edit.form.fields, i, -1) },
                  })
                }
              >
                Move up
              </button>
              <button
                type="button"
                onClick={() =>
                  set({
                    form: { ...edit.form, fields: move(edit.form.fields, i, 1) },
                  })
                }
              >
                Move down
              </button>
              <button
                type="button"
                onClick={() =>
                  set({
                    form: {
                      ...edit.form,
                      fields: edit.form.fields.filter((_, n) => n !== i),
                    },
                  })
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
            set({
              form: {
                ...edit.form,
                fields: [
                  ...edit.form.fields,
                  {
                    id: "field" + Date.now(),
                    label: "New field",
                    type: "text",
                    required: false,
                    placeholder: "",
                    options: [],
                  },
                ],
              },
            })
          }
        >
          <Plus />
          Add field
        </button>
        <button className="primary" disabled={busy} onClick={() => onSave(edit)}>
          Save lead form <ArrowRight />
        </button>
      </article>
    );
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
