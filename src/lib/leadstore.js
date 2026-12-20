import { read, save } from "./server";

const path = (id, session) =>
  "sites/" + id + "/sessions/" + session.replace(/[^\w-]/g, "").slice(0, 55) + ".json";

export async function sessionLead(id, session) {
  if (!session) return null;
  const row = await read(path(id, session), null);
  return row && !Array.isArray(row) ? row : null;
}

export async function markLead(id, session, data) {
  if (!session) return;
  await save(path(id, session), {
    ...data,
    session,
    saved: new Date().toISOString(),
  });
}
