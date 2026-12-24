// Cloudflare Worker "site-monitor-trigger", cron */5. Starts the Uptime CI workflow, because GitHub's
// own schedule is unreliable. Secrets: GH_TOKEN (fine-grained, this repo only, Actions read and write),
// HEARTBEAT_URL (optional Healthchecks ping, so you hear about it if this stops working).
export default {
  async scheduled(_event, env) {
    const res = await fetch("https://api.github.com/repos/tdlab/site-monitor/actions/workflows/uptime.yml/dispatches", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.GH_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "site-monitor-trigger" },
      body: JSON.stringify({ ref: "master" }),
    });
    // Throwing marks the run as failed in Cloudflare's logs, and skips the heartbeat.
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    if (env.HEARTBEAT_URL) await fetch(env.HEARTBEAT_URL);
  },
};
