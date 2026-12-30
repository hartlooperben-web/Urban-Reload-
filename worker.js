const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

const roles = ["visitor", "editor", "admin", "super_admin"];
const permissionsByRole = {
  visitor: {},
  editor: { editWeapons: true, editTrading: true, manageAttachments: true },
  admin: { manageNews: true, manageVisitors: true, manageAttachments: true },
  super_admin: { manageAccounts: true, manageWebsite: true, editWeapons: true, editTrading: true, manageNews: true, manageVisitors: true, manageAttachments: true },
};

const randomId = () => crypto.randomUUID();
const randomToken = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
};
const sha256 = async value => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
};
async function hashPassword(password, salt = randomToken()) {
  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(String(password)),
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: encoder.encode(salt), iterations: 210000, hash: "SHA-256" },
      key,
      256
    );
    const hash = Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
    return `pbkdf2:${salt}:${hash}`;
  } catch (error) {
    console.error("Password hashing failed:", error?.name || "Error", error?.message || String(error));
    throw error;
  }
}
async function verifyPassword(password, stored) {
  const [scheme, salt, expected] = String(stored || "").split(":");
  if (scheme !== "pbkdf2" || !salt || !expected) return false;
  const actual = await hashPassword(password, salt);
  return actual.split(":")[2] === expected;
}
async function bodyJson(request) {
  try { return await request.json(); } catch { return {}; }
}
function userView(row) {
  return { id: row.id, username: row.username, email: row.email, role: row.role, created_at: row.created_at };
}
async function getUser(request, env) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const row = await env.DB.prepare(
    "SELECT u.id, u.username, u.email, u.role, u.created_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at > ?"
  ).bind(token, new Date().toISOString()).first();
  return row || null;
}
function has(user, permission) {
  return Boolean(user && permissionsByRole[user.role]?.[permission]);
}
async function requireUser(request, env) {
  return getUser(request, env);
}
async function listRows(env, table, order = "created_at DESC") {
  return (await env.DB.prepare(`SELECT * FROM ${table} ORDER BY ${order}`).all()).results || [];
}
const tableInfo = {
  weapons: { table: "weapons", key: "weapons", fields: ["weapon_name", "magazine_capacity", "description", "weapon_type", "image_url"], permission: "editWeapons" },
  attachments: { table: "attachments", key: "attachments", fields: ["attachment_name", "attachment_type", "description", "compatible_weapons", "stats", "image_url"], permission: "manageAttachments" },
  "value-items": { table: "value_items", key: "valueItems", fields: ["item_name", "quantity_label", "value_robux"], permission: "editTrading" },
  news: { table: "news", key: "news", fields: ["title", "content", "status"], permission: "manageNews" },
};
function cleanItem(info, body) {
  const item = {};
  for (const field of info.fields) if (body[field] !== undefined) item[field] = body[field];
  if (info.fields.includes("magazine_capacity") && item.magazine_capacity !== undefined) item.magazine_capacity = Number(item.magazine_capacity) || 0;
  if (info.fields.includes("value_robux") && item.value_robux !== undefined) item.value_robux = Number(item.value_robux) || 0;
  return item;
}
async function saveItem(env, info, id, item, create) {
  const fields = Object.keys(item);
  if (!fields.length) throw new Error("No editable fields supplied.");
  if (create) {
    const all = ["id", ...fields, "created_at"];
    const vals = [id, ...fields.map(k => item[k]), new Date().toISOString()];
    await env.DB.prepare(`INSERT INTO ${info.table} (${all.join(",")}) VALUES (${all.map(() => "?").join(",")})`).bind(...vals).run();
  } else {
    await env.DB.prepare(`UPDATE ${info.table} SET ${fields.map(k => `${k}=?`).join(",")} WHERE id=?`).bind(...fields.map(k => item[k]), id).run();
  }
}
async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();
  const body = method === "POST" || method === "PATCH" ? await bodyJson(request) : {};
  const user = await requireUser(request, env);

  if (path === "/api/health" && method === "GET") return json({ status: "online", application: "Urban Reload API", hosting: "Cloudflare Workers", database: "D1" });

  if (path === "/api/auth/captcha" && method === "GET") {
    const a = crypto.getRandomValues(new Uint8Array(1))[0] % 8 + 2;
    const b = crypto.getRandomValues(new Uint8Array(1))[0] % 8 + 2;
    const id = randomId();
    await env.DB.prepare("INSERT INTO captcha_challenges (id, answer_hash, expires_at) VALUES (?, ?, ?)").bind(id, await sha256(String(a + b)), new Date(Date.now() + 5 * 60 * 1000).toISOString()).run();
    return json({ captchaId: id, question: `What is ${a} + ${b}?` });
  }

  if (path === "/api/auth/register" && method === "POST") {
    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (username.length < 3 || username.length > 24) return json({ error: "Username must be 3–24 characters." }, 400);
    if (!/^[a-zA-Z0-9_]+$/.test(username)) return json({ error: "Username may contain only letters, numbers and underscores." }, 400);
    if (!/^\S+@\S+\.\S+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
    if (password.length < 8) return json({ error: "Password must contain at least 8 characters." }, 400);
    const challenge = await env.DB.prepare("SELECT answer_hash, expires_at FROM captcha_challenges WHERE id=?").bind(String(body.captchaId || "")).first();
    if (!challenge || challenge.expires_at <= new Date().toISOString() || challenge.answer_hash !== await sha256(String(body.captchaAnswer || "").trim())) return json({ error: "CAPTCHA answer is incorrect or expired." }, 400);
    await env.DB.prepare("DELETE FROM captcha_challenges WHERE id=?").bind(body.captchaId).run();
    const id = randomId();
    try {
      await env.DB.prepare("INSERT INTO users (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, 'visitor')").bind(id, username, email, await hashPassword(password)).run();
    } catch (error) {
      const msg = String(error);
      return json({ error: msg.includes("UNIQUE") ? "That username or email is already registered." : "Could not create account." }, 400);
    }
    return json({ success: true, message: "Account created successfully." }, 201);
  }

  if (path === "/api/auth/bootstrap" && method === "POST") {
    if (!env.BOOTSTRAP_SECRET || String(body.secret || "") !== env.BOOTSTRAP_SECRET) return json({ error: "Invalid setup secret." }, 403);
    const count = await env.DB.prepare("SELECT COUNT(*) AS count FROM users").first();
    if (Number(count?.count || 0) > 0) return json({ error: "Initial administrator has already been created." }, 409);
    const password = String(body.password || "");
    if (password.length < 12) return json({ error: "Choose an administrator password with at least 12 characters." }, 400);
    const id = randomId();
    await env.DB.prepare("INSERT INTO users (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)").bind(id, "Fishy", "fishy-admin@local.invalid", await hashPassword(password), "super_admin").run();
    return json({ success: true, username: "Fishy", role: "super_admin" }, 201);
  }

  if (path === "/api/auth/login" && method === "POST") {
    const row = await env.DB.prepare("SELECT * FROM users WHERE username=? COLLATE NOCASE").bind(String(body.username || "").trim()).first();
    if (!row || !(await verifyPassword(String(body.password || ""), row.password_hash))) return json({ error: "Incorrect username or password." }, 401);
    const token = randomToken();
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    await env.DB.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)").bind(token, row.id, expires).run();
    return json({ token, user: userView(row) });
  }

  if (path === "/api/auth/logout" && method === "POST") {
    const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    if (token) await env.DB.prepare("DELETE FROM sessions WHERE id=?").bind(token).run();
    return json({ success: true });
  }
  if (path === "/api/auth/permissions" && method === "GET") {
    if (!user) return json({ error: "Please sign in." }, 401);
    return json({ permissions: permissionsByRole[user.role] || {} });
  }

  if (path === "/api/admin/users" && method === "GET") {
    if (!has(user, "manageAccounts")) return json({ error: "Admin access required." }, 403);
    const rows = await env.DB.prepare("SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC").all();
    return json({ users: rows.results || [] });
  }
  if (path === "/api/admin/users" && method === "POST") {
    if (!has(user, "manageAccounts")) return json({ error: "Super Admin access required." }, 403);
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const role = roles.includes(body.role) && body.role !== "super_admin" ? body.role : "admin";
    if (username.length < 3 || password.length < 8) return json({ error: "Username must be at least 3 characters and password at least 8 characters." }, 400);
    const id = randomId();
    try {
      await env.DB.prepare("INSERT INTO users (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)").bind(id, username, `${username.toLowerCase()}-${id.slice(0,8)}@local.invalid`, await hashPassword(password), role).run();
    } catch { return json({ error: "That username is already in use." }, 400); }
    const created = await env.DB.prepare("SELECT id, username, email, role, created_at FROM users WHERE id=?").bind(id).first();
    return json({ user: created }, 201);
  }

  const userRoleMatch = path.match(/^\/api\/admin\/users\/([^/]+)\/role$/);
  if (userRoleMatch && method === "PATCH") {
    if (!has(user, "manageAccounts")) return json({ error: "Super Admin access required." }, 403);
    const role = String(body.role || "");
    if (!roles.includes(role) || role === "super_admin") return json({ error: "Invalid role." }, 400);
    const target = await env.DB.prepare("SELECT id, role FROM users WHERE id=?").bind(userRoleMatch[1]).first();
    if (!target || target.role === "super_admin") return json({ error: "Account not found or protected." }, 404);
    await env.DB.prepare("UPDATE users SET role=? WHERE id=?").bind(role, target.id).run();
    return json({ success: true });
  }
  const userDeleteMatch = path.match(/^\/api\/admin\/users\/([^/]+)$/);
  if (userDeleteMatch && method === "DELETE") {
    if (!has(user, "manageAccounts")) return json({ error: "Super Admin access required." }, 403);
    await env.DB.prepare("DELETE FROM users WHERE id=? AND role!='super_admin'").bind(userDeleteMatch[1]).run();
    return json({ success: true });
  }

  if (path === "/api/admin/visitors" && method === "GET") {
    if (!has(user, "manageVisitors")) return json({ error: "Admin access required." }, 403);
    const rows = await env.DB.prepare("SELECT id, username, email, role, created_at FROM users WHERE role='visitor' ORDER BY created_at DESC").all();
    return json({ visitors: rows.results || [] });
  }
  const visitorRoleMatch = path.match(/^\/api\/admin\/visitors\/([^/]+)\/role$/);
  if (visitorRoleMatch && method === "PATCH") {
    if (!has(user, "manageVisitors")) return json({ error: "Admin access required." }, 403);
    const role = String(body.role || "");
    if (!["visitor", "editor", "admin"].includes(role)) return json({ error: "Invalid role." }, 400);
    await env.DB.prepare("UPDATE users SET role=? WHERE id=? AND role!='super_admin'").bind(role, visitorRoleMatch[1]).run();
    return json({ success: true });
  }

  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "api") {
    let key = parts[1];
    let isAdminNews = key === "admin" && parts[2] === "news";
    if (isAdminNews) key = "news";
    const info = tableInfo[key];
    if (info) {
      const id = (isAdminNews ? parts[3] : parts[2]) || null;
      if (method === "GET") {
        if (key === "news" && !isAdminNews) {
          const rows = await env.DB.prepare("SELECT * FROM news WHERE status='published' ORDER BY created_at DESC").all();
          return json({ news: rows.results || [] });
        }
        if (isAdminNews && !has(user, "manageNews")) return json({ error: "Admin access required." }, 403);
        const rows = await listRows(env, info.table);
        return json({ [info.key]: rows });
      }
      if (!user || !has(user, info.permission)) return json({ error: "You do not have permission to edit this section." }, 403);
      if (method === "POST") {
        const item = cleanItem(info, body);
        if (key === "news" && !["draft", "published"].includes(item.status)) item.status = "draft";
        const idNew = randomId();
        await saveItem(env, info, idNew, item, true);
        const row = await env.DB.prepare(`SELECT * FROM ${info.table} WHERE id=?`).bind(idNew).first();
        return json({ [key === "value-items" ? "valueItem" : key === "news" ? "news" : key.slice(0, -1)]: row }, 201);
      }
      if (method === "PATCH" && id) {
        const item = cleanItem(info, body);
        await saveItem(env, info, id, item, false);
        const row = await env.DB.prepare(`SELECT * FROM ${info.table} WHERE id=?`).bind(id).first();
        if (!row) return json({ error: "Item not found." }, 404);
        return json({ [key === "value-items" ? "valueItem" : key === "news" ? "news" : key.slice(0, -1)]: row });
      }
      if (method === "DELETE" && id) {
        await env.DB.prepare(`DELETE FROM ${info.table} WHERE id=?`).bind(id).run();
        return json({ success: true });
      }
    }
  }
  return json({ error: "Endpoint not found." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await handleApi(request, env); }
      catch (error) {
        console.error("Urban Reload API error", error);
        return json({ error: "Server error. Check the Worker logs." }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
