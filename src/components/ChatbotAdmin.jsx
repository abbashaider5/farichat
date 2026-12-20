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
  if (tab === "Google Sheet")
    return (
      <div className="stack">
        <article className="padding stack">
          <h2>Google Sheet Integration</h2>
          <p>
            Connect a free Google Apps Script web app so leads can land in your
            sheet. No paid Google service is required.
          </p>
          <label>
            Apps Script web app URL
            <input
              value={edit.sheet.url}
              placeholder="https://script.google.com/macros/s/.../exec"
              onChange={(e) =>
                set({ sheet: { ...edit.sheet, url: e.target.value } })
              }
            />
          </label>
          <label>
            Google Sheet ID or URL
            <input
              value={edit.sheet.sheetId}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              onChange={(e) =>
                set({ sheet: { ...edit.sheet, sheetId: e.target.value } })
              }
            />
          </label>
          <label>
            Sheet tab name
            <input
              value={edit.sheet.tab}
              onChange={(e) =>
                set({ sheet: { ...edit.sheet, tab: e.target.value } })
              }
            />
          </label>
          <div className="pair">
            {Object.entries(edit.sheet.mapping).map(([key, col]) => (
              <label key={key}>
                {key} column
                <input
                  maxLength={1}
                  value={col}
                  onChange={(e) =>
                    set({
                      sheet: {
                        ...edit.sheet,
                        mapping: {
                          ...edit.sheet.mapping,
                          [key]: e.target.value.toUpperCase(),
                        },
                      },
                    })
                  }
                />
              </label>
            ))}
          </div>
          <button
            className="primary"
            disabled={busy}
            onClick={() => onSave(edit)}
          >
            Save sheet settings <ArrowRight />
          </button>
          <button disabled={busy} onClick={onTest}>
            Test Connection
          </button>
        </article>
        <article className="padding stack">
          <h2>Setup guide</h2>
          <ol className="guide">
            <li>Open your Google Sheet and copy the Sheet ID from the URL.</li>
            <li>
              In the sheet, go to Extensions → Apps Script and paste the sample
              script from this page.
            </li>
            <li>
              Deploy → New deployment → Web app. Execute as yourself and allow
              access to anyone.
            </li>
            <li>Copy the web app URL, paste it above, then click Test Connection.</li>
            <li>
              A success message means a test row was written to the tab you
              chose.
            </li>
          </ol>
          <pre>{`function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var sheet = SpreadsheetApp.openById(data.sheetId || SpreadsheetApp.getActive().getId());
  var tab = sheet.getSheetByName(data.tab || "Leads") || sheet.insertSheet(data.tab || "Leads");
  var map = data.mapping || {name:"A",phone:"B",email:"C",requirement:"D",datetime:"E",summary:"F",source:"G",session:"H"};
  var row = tab.getLastRow() + 1;
  Object.keys(map).forEach(function(key) {
    tab.getRange(map[key] + row).setValue(data[key] || "");
  });
  return ContentService.createTextOutput(JSON.stringify({success:true})).setMimeType(ContentService.MimeType.JSON);
}`}</pre>
        </article>
      </div>
    );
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
      <label className="inline">
        <input
          type="checkbox"
          checked={edit.poweredBy.enabled}
          onChange={(e) =>
            set({ poweredBy: { ...edit.poweredBy, enabled: e.target.checked } })
          }
        />
        Show Powered by line
      </label>
      <div className="pair">
        <label>
          Powered by text
          <input
            value={edit.poweredBy.text}
            onChange={(e) =>
              set({ poweredBy: { ...edit.poweredBy, text: e.target.value } })
            }
          />
        </label>
        <label>
          Powered by link
          <input
            value={edit.poweredBy.url}
            onChange={(e) =>
              set({ poweredBy: { ...edit.poweredBy, url: e.target.value } })
            }
          />
        </label>
      </div>
      <button className="primary" disabled={busy} onClick={() => onSave(edit)}>
        Save chatbot settings <ArrowRight />
      </button>
    </article>
  );
}
