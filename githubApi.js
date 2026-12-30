const OWNER = "hartlooperben-web";
const REPO = "Urban-Reload-";
const BRANCH = "main";
const API = `https://api.github.com/repos/${OWNER}/${REPO}/contents`;
const files = {
  weapons: "data/weapons.json",
  attachments: "data/attachments.json",
  "value-items": "data/value-items.json",
  news: "data/news.json",
  users: "data/users.json",
};
let token = sessionStorage.getItem("ur_github_token") || "";
const nativeFetch = window.fetch.bind(window);
const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {status, headers:{"Content-Type":"application/json"}});
async function readFile(key, includeSha = false) {
  const path = files[key];
  // Public visitors read the raw JSON directly, avoiding GitHub REST API rate limits.
  if (!includeSha) {
    const raw = await nativeFetch(`https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path}`);
    if (!raw.ok) throw new Error(`Could not read ${path} (${raw.status}).`);
    return {data: await raw.json(), sha: null};
  }
  // Only an authenticated edit needs the Contents API blob SHA.
  const res = await nativeFetch(`${API}/${path}?ref=${BRANCH}`, {headers:{Accept:"application/vnd.github+json"}});
  if (!res.ok) throw new Error(`Could not read ${path} (${res.status}).`);
  const meta = await res.json();
  const raw = await nativeFetch(meta.download_url);
  if (!raw.ok) throw new Error(`Could not download ${path} (${raw.status}).`);
  return {data: await raw.json(), sha: meta.sha};
}
async function writeFile(key, data, message) {
  if (!token) throw new Error("Sign in with a GitHub token that has Contents: Read and write permission.");
  const path = files[key];
  const current = await readFile(key, true);
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(data, null, 2) + "\n")));
  const res = await nativeFetch(`${API}/${path}`, {method:"PUT", headers:{Authorization:`Bearer ${token}`,Accept:"application/vnd.github+json","Content-Type":"application/json","X-GitHub-Api-Version":"2022-11-28"},body:JSON.stringify({message,content:encoded,sha:current.sha,branch:BRANCH})});
  const result = await res.json();
  if (!res.ok) throw new Error(result.message || `GitHub save failed (${res.status}).`);
  return result;
}
async function verifyToken(candidate) {
  const res = await nativeFetch("https://api.github.com/user", {headers:{Authorization:`Bearer ${candidate}`,Accept:"application/vnd.github+json"}});
  if (!res.ok) throw new Error("GitHub token rejected. Check the token and its repository permissions.");
  const user = await res.json();
  token = candidate; sessionStorage.setItem("ur_github_token", candidate);
  return user;
}
function parseBody(options) { try { return JSON.parse(options.body || "{}"); } catch { return {}; } }
export async function githubFetch(input, init = {}) {
  const url = typeof input === "string" ? input : input.url;
  const path = new URL(url, location.href).pathname;
  const method = (init.method || "GET").toUpperCase();
  const body = parseBody(init);
  try {
    if (path === "/api/auth/login" && method === "POST") {
      const who = await verifyToken(body.password);
      const repo = await nativeFetch(`https://api.github.com/repos/${OWNER}/${REPO}`, {headers:{Authorization:`Bearer ${token}`,Accept:"application/vnd.github+json"}});
      if (!repo.ok) throw new Error("Token is valid, but cannot access the Urban Reload repository.");
      return jsonResponse({token:"github-session",user:{id:who.login,username:body.username || who.login,role:"super_admin"}});
    }
    if (path === "/api/auth/permissions") return jsonResponse({permissions:{manageAccounts:true,manageWebsite:true,editWeapons:true,editTrading:true,manageNews:true,manageVisitors:true}});
    if (path === "/api/auth/captcha") return jsonResponse({captchaId:"static",question:"GitHub Pages mode: registration is disabled. Ask the administrator for access."});
    if (path === "/api/auth/register") return jsonResponse({error:"Public registration is disabled on this GitHub Pages version."},403);
    if (path.startsWith("/api/")) {
      const bits = path.split("/").filter(Boolean);
      const key = bits[1] === "admin" ? (bits[2] === "news" ? "news" : "users") : bits[1];
      if (!files[key]) return jsonResponse({error:"Unknown endpoint."},404);
      const {data} = await readFile(key);
      const listKey = key === "value-items" ? "valueItems" : key === "users" ? "users" : key;
      const list = data[listKey] || [];
      const id = bits[bits.length - 1] !== key && bits[bits.length - 1] !== "news" && bits[bits.length - 1] !== "users" ? bits[bits.length - 1] : null;
      if (method === "GET") {
        if (key === "users" && bits[1] === "admin" && bits[2] === "visitors") return jsonResponse({visitors:data.visitors || []});
        if (key === "users") return jsonResponse({users:list});
        if (key === "news" && bits[1] === "news") return jsonResponse({news:list.filter(article => article.status === "published")});
        return jsonResponse(data);
      }
      if (!token) return jsonResponse({error:"Please sign in with GitHub first."},401);
      if (key === "users") {
        if (bits[2] === "visitors") return jsonResponse({visitors:data.visitors || []});
        return jsonResponse({error:"User administration is not supported in GitHub Pages mode. Manage repository collaborators in GitHub."},403);
      }
      if (method === "POST") {
        const item = {...body,id:crypto.randomUUID(),created_at:new Date().toISOString()};
        if (key === "news" && !item.status) item.status = "draft";
        list.unshift(item); data[listKey] = list;
        await writeFile(key,data,`Add ${key} entry: ${item.name || item.title || item.item_name || item.attachment_name || item.id}`);
        return jsonResponse(key === "value-items" ? {valueItem:item} : key === "news" ? {news:item} : {[key.slice(0,-1)]:item});
      }
      if (method === "PATCH") {
        const index = list.findIndex(x => String(x.id) === String(id));
        if (index < 0) return jsonResponse({error:"Item not found."},404);
        list[index] = {...list[index],...body}; data[listKey] = list;
        await writeFile(key,data,`Update ${key} item ${id}`);
        return jsonResponse(key === "value-items" ? {valueItem:list[index]} : key === "news" ? {news:list[index]} : {[key.slice(0,-1)]:list[index]});
      }
      if (method === "DELETE") {
        data[listKey] = list.filter(x => String(x.id) !== String(id));
        await writeFile(key,data,`Delete ${key} item ${id}`);
        return jsonResponse({success:true});
      }
    }
    return jsonResponse({error:"Unsupported request."},404);
  } catch (error) { return jsonResponse({error:error.message || "GitHub request failed."},500); }
}
export function clearGithubSession(){ token=""; sessionStorage.removeItem("ur_github_token"); }
