import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { read, save, check, clean, equal } from "./server";

const path = "platform/auth.json";

function digest(password, salt) {
  return scryptSync(password, salt, 32).toString("hex");
}

function same(a, b) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function checkPassword(password) {
  const stored = await read(path, {});
  if (stored?.hash && stored?.salt)
    return same(digest(password, stored.salt), stored.hash);
  return (
    !!process.env.ADMIN_PASSWORD &&
    equal(password, process.env.ADMIN_PASSWORD)
  );
}

export async function changePassword(current, next, confirm) {
  const password = clean(current, 200);
  const fresh = clean(next, 200);
  check(await checkPassword(password), "Current password is incorrect.", 401);
  check(fresh.length >= 8, "Use a new password with at least 8 characters.");
  check(fresh === clean(confirm, 200), "New password and confirmation do not match.");
  check(fresh !== password, "Choose a different password.");
  const stored = await read(path, {});
  const salt = randomBytes(16).toString("hex");
  await save(path, {
    salt,
    hash: digest(fresh, salt),
    epoch: Number(stored?.epoch || 0) + 1,
  });
  return { ok: true };
}
