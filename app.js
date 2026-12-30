"use strict";

/* Community Agent CRM — public demo build.
   Sample leads are fictional. Real prospect data must never be
   committed to this repository. Data is stored in localStorage. */

const STATUSES = [
  "not contacted", "contacted", "replied", "interested",
  "demo sent", "price sent", "test booked", "client", "dead", "not fit",
];
const GOAL_CLIENTS = 3;
const STORAGE_KEY = "community-agent-crm-demo-v1";

const SAMPLE_LEADS = [
  { handle: "example_alpha_admin", community: "Example Alpha Room", followers: 4200, platform: "both",
    price: 50, telegram: "example_alpha_tg", email: "", whatsapp: "", manualPayment: true,
    hasCheckout: false, activeDaysAgo: 1, estimatedMembers: 45, dmsOpen: true,
    status: "not contacted", followUpInDays: 0, notes: "Manual screenshot payments in posts" },
  { handle: "example_futures_vip", community: "Example Futures VIP", followers: 9800, platform: "discord",
    price: 75, telegram: "example_futures_tg", email: "", whatsapp: "", manualPayment: true,
    hasCheckout: false, activeDaysAgo: 2, estimatedMembers: 80, dmsOpen: true,
    status: "contacted", followUpInDays: 2, notes: "Spots-open posts every week" },
  { handle: "example_lowcap_calls", community: "Example Lowcap Calls", followers: 2600, platform: "both",
    price: 30, telegram: "", email: "", whatsapp: "", manualPayment: true,
    hasCheckout: false, activeDaysAgo: 4, estimatedMembers: 25, dmsOpen: true,
    status: "replied", followUpInDays: 1, notes: "Asked how unlock works" },
  { handle: "example_signals_hub", community: "Example Signals Hub", followers: 15000, platform: "telegram",
    price: 100, telegram: "example_signals_tg", email: "", whatsapp: "", manualPayment: false,
    hasCheckout: true, activeDaysAgo: 1, estimatedMembers: 300, dmsOpen: false,
    status: "not fit", followUpInDays: 0, notes: "Already has a checkout system" },
  { handle: "example_memecoin_vip", community: "Example Memecoin VIP", followers: 6100, platform: "both",
    price: 40, telegram: "example_memecoin_tg", email: "", whatsapp: "", manualPayment: true,
    hasCheckout: false, activeDaysAgo: 0, estimatedMembers: 60, dmsOpen: true,
    status: "interested", followUpInDays: 0, notes: "Wants a live test" },
  { handle: "example_quiet_admin", community: "Example Quiet Group", followers: 900, platform: "discord",
    price: 20, telegram: "", email: "", whatsapp: "", manualPayment: false,
    hasCheckout: false, activeDaysAgo: 40, estimatedMembers: 5, dmsOpen: false,
    status: "dead", followUpInDays: 0, notes: "Inactive" },
];

let leads = load();
let selectedHandle = leads[0]?.handle || "";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch (_) { /* fall through to sample data */ }
  return structuredClone(SAMPLE_LEADS);
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

/* Smart score: rewards manual-payment pain, activity and reachability;
   penalizes an existing checkout system and inactivity. */
function scoreLead(lead) {
  let score = 0;
  if (lead.price > 0) score += 3;
  if (lead.manualPayment) score += 5;
  if (lead.activeDaysAgo <= 3) score += 2;
  else if (lead.activeDaysAgo <= 7) score += 1;
  if (lead.telegram) score += 2;
  if (lead.dmsOpen) score += 2;
  if (lead.platform === "discord" || lead.platform === "both") score += 2;
  if (lead.estimatedMembers >= 30) score += 3;
  if (lead.hasCheckout) score -= 6;
  if (lead.activeDaysAgo > 30) score -= 6;
  if (lead.followers < 500 || lead.followers > 30000) score -= 3;
  return score;
}

function tierFor(score) {
  return score >= 12 ? "A" : score >= 8 ? "B" : "C";
}

function nextAction(lead) {
  switch (lead.status) {
    case "not contacted": return "Send personalized opener";
    case "contacted": return `Follow up in ${lead.followUpInDays || 2} day(s)`;
    case "replied": return "Ask member count + payment method";
    case "interested": return "Offer a live test";
    case "demo sent": return "Ask what they thought";
    case "price sent": return "Handle objections, offer pay-after-test";
    case "test booked": return "Run the live test";
    case "client": return "Onboard and support";
    default: return "—";
  }
}

function enriched() {
  return leads
    .map((lead) => ({ ...lead, score: scoreLead(lead), tier: tierFor(scoreLead(lead)) }))
    .sort((a, b) => b.score - a.score);
}

function render() {
  const all = enriched();
  const clients = all.filter((l) => l.status === "client").length;
  const replied = all.filter((l) => !["not contacted", "contacted"].includes(l.status)).length;
  const contacted = all.filter((l) => l.status !== "not contacted").length;
  const pipelineValue = all
    .filter((l) => ["interested", "demo sent", "price sent", "test booked"].includes(l.status))
    .reduce((sum, l) => sum + 300 + 50, 0);

  document.getElementById("kpis").innerHTML = [
    [all.length, "Total leads"],
    [all.filter((l) => l.tier === "A").length, "Tier A leads"],
    [contacted ? Math.round((replied / contacted) * 100) + "%" : "—", "Reply rate"],
    ["$" + pipelineValue.toLocaleString(), "Pipeline value"],
    [`${clients}/${GOAL_CLIENTS}`, "Founding clients"],
  ].map(([value, label]) => `<div class="kpi"><b>${value}</b><span>${label}</span></div>`).join("");

  document.getElementById("goalText").textContent =
    `${clients} of ${GOAL_CLIENTS} founding clients`;
  document.getElementById("goalBar").style.width =
    Math.min(100, (clients / GOAL_CLIENTS) * 100) + "%";

  document.getElementById("funnel").innerHTML = STATUSES.slice(0, 8).map((status) =>
    `<div class="stage"><b>${all.filter((l) => l.status === status).length}</b><span>${status}</span></div>`
  ).join("");

  document.getElementById("hotLeads").innerHTML = all
    .filter((l) => !["dead", "not fit", "client"].includes(l.status))
    .slice(0, 5)
    .map((l) => `<li><strong>@${escapeHtml(l.handle)}</strong>
      <span class="badge tier${l.tier}">${l.tier} · ${l.score}</span><br>
      <span class="muted">${escapeHtml(l.community)} — ${nextAction(l)}</span></li>`)
    .join("") || "<li class='muted'>No hot leads yet.</li>";

  const due = all.filter((l) =>
    ["contacted", "replied", "interested"].includes(l.status) && (l.followUpInDays || 0) <= 2);
  document.getElementById("followUps").innerHTML = due.length
    ? due.map((l) => `<li><strong>@${escapeHtml(l.handle)}</strong>
        <span class="muted">— ${nextAction(l)}</span></li>`).join("")
    : "<li class='muted'>Nothing due. Good.</li>";

  renderRows(all);
  renderDm(all.find((l) => l.handle === selectedHandle) || all[0]);
}

function renderRows(all) {
  const query = document.getElementById("search").value.trim().toLowerCase();
  const tier = document.getElementById("tierFilter").value;
  const status = document.getElementById("statusFilter").value;
  const rows = all.filter((l) =>
    (!query || `${l.handle} ${l.community}`.toLowerCase().includes(query)) &&
    (!tier || l.tier === tier) &&
    (!status || l.status === status));

  document.getElementById("leadRows").innerHTML = rows.map((l) => `
    <tr class="${l.handle === selectedHandle ? "selected" : ""}">
      <td><strong>@${escapeHtml(l.handle)}</strong><br><span class="muted">${escapeHtml(l.community)}</span></td>
      <td>${l.score}</td>
      <td><span class="badge tier${l.tier}">${l.tier}</span></td>
      <td>${Number(l.followers).toLocaleString()}</td>
      <td>${escapeHtml(l.platform)}</td>
      <td>$${l.price}/mo</td>
      <td>${[l.telegram && "Telegram", l.email && "Email", l.whatsapp && "WhatsApp"]
        .filter(Boolean).join(", ") || "X only"}</td>
      <td><select data-status="${escapeHtml(l.handle)}">
        ${STATUSES.map((s) => `<option ${s === l.status ? "selected" : ""}>${s}</option>`).join("")}
      </select></td>
      <td>${nextAction(l)}</td>
      <td><button class="ghost" data-select="${escapeHtml(l.handle)}">DM</button></td>
    </tr>`).join("") || `<tr><td colspan="10" class="muted">No leads match.</td></tr>`;

  document.querySelectorAll("[data-select]").forEach((btn) =>
    btn.addEventListener("click", () => {
      selectedHandle = btn.dataset.select;
      render();
      document.getElementById("dmPanel").scrollIntoView({ behavior: "smooth" });
    }));
  document.querySelectorAll("[data-status]").forEach((select) =>
    select.addEventListener("change", () => {
      const lead = leads.find((l) => l.handle === select.dataset.status);
      if (lead) { lead.status = select.value; save(); render(); }
    }));
}

function renderDm(lead) {
  if (!lead) return;
  selectedHandle = lead.handle;
  document.getElementById("dmLeadName").textContent =
    `Preparing a message for @${lead.handle} (${lead.community}). A human always sends it.`;
  document.getElementById("dmText").value =
`hey, saw ${lead.community} and the premium access posts

quick question, how are you handling premium payments right now?
manual screenshots?

i built an agent that automates that part. member taps a button,
gets an invoice, pays, and the role unlocks automatically.
reminders and expiry too, money goes direct to your wallet

how many paid members do you have right now?`;
  document.getElementById("openX").onclick = () =>
    window.open(`https://x.com/${encodeURIComponent(lead.handle)}`, "_blank");
  document.getElementById("openTelegram").onclick = () => {
    if (lead.telegram) window.open(`https://t.me/${encodeURIComponent(lead.telegram)}`, "_blank");
    else alert("No Telegram handle recorded for this lead.");
  };
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* CSV import / export */
function toCsv(rows) {
  const fields = ["handle", "community", "followers", "platform", "price", "telegram",
    "email", "whatsapp", "manualPayment", "hasCheckout", "activeDaysAgo",
    "estimatedMembers", "dmsOpen", "status", "followUpInDays", "notes"];
  const escape = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  return [fields.join(","), ...rows.map((r) => fields.map((f) => escape(r[f])).join(","))].join("\n");
}

function parseCsv(text) {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/);
  const headers = headerLine.split(",").map((h) => h.trim());
  return lines.filter(Boolean).map((line) => {
    const values = line.match(/("([^"]|"")*"|[^,]*)/g).filter((_, i) => i % 2 === 0);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = (values[i] || "").replace(/^"|"$/g, "").replaceAll('""', '"');
    });
    return {
      handle: row.handle.replace(/^@/, ""), community: row.community || "",
      followers: Number(row.followers) || 0, platform: row.platform || "both",
      price: Number(row.price) || 0, telegram: row.telegram || "",
      email: row.email || "", whatsapp: row.whatsapp || "",
      manualPayment: row.manualPayment === "true", hasCheckout: row.hasCheckout === "true",
      activeDaysAgo: Number(row.activeDaysAgo) || 0,
      estimatedMembers: Number(row.estimatedMembers) || 0,
      dmsOpen: row.dmsOpen === "true",
      status: STATUSES.includes(row.status) ? row.status : "not contacted",
      followUpInDays: Number(row.followUpInDays) || 0, notes: row.notes || "",
    };
  }).filter((l) => l.handle);
}

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([toCsv(leads)], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "community-agent-crm-leads.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("importFile").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const imported = parseCsv(await file.text());
  const byHandle = new Map(leads.map((l) => [l.handle.toLowerCase(), l]));
  imported.forEach((lead) => byHandle.set(lead.handle.toLowerCase(), lead));
  leads = [...byHandle.values()];
  save(); render();
  alert(`Imported ${imported.length} lead(s). Duplicates were merged by handle.`);
});

document.getElementById("resetBtn").addEventListener("click", () => {
  leads = structuredClone(SAMPLE_LEADS);
  selectedHandle = leads[0].handle;
  save(); render();
});

document.getElementById("addForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const handle = String(data.get("handle")).trim().replace(/^@/, "");
  if (leads.some((l) => l.handle.toLowerCase() === handle.toLowerCase())) {
    alert("That handle is already in the CRM.");
    return;
  }
  leads.unshift({
    handle, community: String(data.get("community") || ""),
    followers: Number(data.get("followers")) || 0,
    platform: String(data.get("platform")), price: Number(data.get("price")) || 0,
    telegram: String(data.get("telegram") || "").replace(/^@/, ""),
    email: "", whatsapp: "", manualPayment: data.get("manualPayment") === "on",
    hasCheckout: data.get("hasCheckout") === "on", activeDaysAgo: 0,
    estimatedMembers: 0, dmsOpen: true, status: "not contacted",
    followUpInDays: 0, notes: "",
  });
  selectedHandle = handle;
  save(); render(); event.target.reset();
});

document.getElementById("copyDm").addEventListener("click", async () => {
  await navigator.clipboard.writeText(document.getElementById("dmText").value);
  alert("DM copied. Personalize it before sending.");
});

document.getElementById("markSent").addEventListener("click", () => {
  const lead = leads.find((l) => l.handle === selectedHandle);
  if (lead && lead.status === "not contacted") {
    lead.status = "contacted";
    lead.followUpInDays = 2;
    save(); render();
  }
});

["search", "tierFilter", "statusFilter"].forEach((id) =>
  document.getElementById(id).addEventListener("input", render));

document.getElementById("statusFilter").innerHTML =
  `<option value="">All statuses</option>` + STATUSES.map((s) => `<option>${s}</option>`).join("");

render();
