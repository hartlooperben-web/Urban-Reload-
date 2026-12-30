// Legacy helper retained for the existing App import.
// API requests are now handled by the Cloudflare Worker.
export function clearGithubSession() {
  sessionStorage.removeItem("ur_github_token");
  sessionStorage.removeItem("ur_auth_token");
}
