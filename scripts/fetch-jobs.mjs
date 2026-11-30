// Zero-dependency .NET Developer Job Fetcher (100% Free Forever)
// Runs on Node.js 20+ (GitHub Actions ubuntu-latest)

import fs from "node:fs";

const KEYWORDS = [
  ".net",
  "dotnet",
  "c#",
  "asp.net",
  "maui",
  "blazor",
  "entity framework",
];

function matchesDotNet(text = "") {
  const lower = text.toLowerCase();
  return KEYWORDS.some((kw) => lower.includes(kw));
}

function isIndiaOrRemote(location = "") {
  const lower = (location || "").toLowerCase();
  if (!lower) return true;
  return (
    lower.includes("india") ||
    lower.includes("remote") ||
    lower.includes("worldwide") ||
    lower.includes("anywhere") ||
    lower.includes("global") ||
    lower.includes("apac") ||
    lower.includes("asia") ||
    lower.includes("chennai") ||
    lower.includes("bengaluru") ||
    lower.includes("bangalore") ||
    lower.includes("hyderabad") ||
    lower.includes("pune") ||
    lower.includes("mumbai")
  );
}

async function safeFetchJson(url, headers = {}) {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "DotNetJobAlertsBot/1.0",
        Accept: "application/json",
        ...headers,
      },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchRemotive() {
  const data = await safeFetchJson(
    "https://remotive.com/api/remote-jobs?search=.net&limit=25"
  );
  if (!data?.jobs) return [];
  return data.jobs
    .filter(
      (j) =>
        matchesDotNet(`${j.title} ${(j.tags || []).join(" ")}`) &&
        isIndiaOrRemote(j.candidate_required_location)
    )
    .map((j) => ({
      title: j.title,
      company: j.company_name,
      location: j.candidate_required_location || "Remote",
      date: (j.publication_date || "").slice(0, 10),
      url: j.url,
      source: "Remotive",
    }));
}

async function fetchRemoteOK() {
  const data = await safeFetchJson("https://remoteok.com/api");
  if (!Array.isArray(data)) return [];
  return data
    .slice(1)
    .filter(
      (j) =>
        matchesDotNet(`${j.position || ""} ${(j.tags || []).join(" ")}`) &&
        isIndiaOrRemote(j.location || "Remote")
    )
    .map((j) => ({
      title: j.position,
      company: j.company,
      location: j.location || "Remote",
      date: (j.date || "").slice(0, 10),
      url: j.url || `https://remoteok.com/remote-jobs/${j.id}`,
      source: "RemoteOK",
    }));
}

async function fetchJobicy() {
  const data = await safeFetchJson(
    "https://jobicy.com/api/v2/remote-jobs?count=30&tag=dotnet"
  );
  if (!data?.jobs) return [];
  return data.jobs
    .filter((j) => isIndiaOrRemote(j.jobGeo))
    .map((j) => ({
      title: j.jobTitle,
      company: j.companyName,
      location: j.jobGeo || "Remote",
      date: (j.pubDate || "").slice(0, 10),
      url: j.url,
      source: "Jobicy",
    }));
}

async function sendTelegram(markdownText) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const trimmed =
    markdownText.length > 3800
      ? markdownText.slice(0, 3800) + "\n\n...see full list on GitHub Issues"
      : markdownText;

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: trimmed,
      disable_web_page_preview: true,
    }),
  }).catch(() => {});
}

async function main() {
  const [remotive, remoteok, jobicy] = await Promise.all([
    fetchRemotive(),
    fetchRemoteOK(),
    fetchJobicy(),
  ]);

  const seen = new Set();
  const jobs = [...remotive, ...remoteok, ...jobicy]
    .filter((j) => {
      const key = `${j.title}|${j.company}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 20);

  const todayIST = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const lines = [
    `## .NET Developer Job Alerts — ${todayIST}`,
    "",
    "### Quick 24-Hour India Search Links (Direct Portals)",
    "- **Naukri (.NET Full Stack, Last 24h):** https://www.naukri.com/dot-net-full-stack-developer-jobs?jobAge=1",
    "- **LinkedIn (.NET Developer India, Last 24h):** https://www.linkedin.com/jobs/search/?keywords=.NET%20Full%20Stack%20Developer&location=India&f_TPR=r86400",
    "- **Indeed India (.NET Developer, Last 24h):** https://in.indeed.com/jobs?q=.net+developer&l=India&fromage=1",
    "",
    `### Fresh Remote / India .NET Openings Found (${jobs.length})`,
    "",
  ];

  if (jobs.length === 0) {
    lines.push(
      "_No new matching API listings found in this run — use the direct 24-hour portal links above._"
    );
  } else {
    lines.push("| Role | Company | Location | Posted | Source | Link |");
    lines.push("|------|---------|----------|--------|--------|------|");
    for (const j of jobs) {
      const clean = (s) => (s || "").replace(/\|/g, "/").trim();
      lines.push(
        `| ${clean(j.title)} | ${clean(j.company)} | ${clean(j.location)} | ${clean(j.date)} | ${j.source} | [Apply](${j.url}) |`
      );
    }
  }

  const report = lines.join("\n") + "\n";
  fs.writeFileSync("latest-report.md", report, "utf8");
  console.log(`Found ${jobs.length} .NET job(s). Wrote latest-report.md`);

  await sendTelegram(
    `Daily .NET Job Alerts (${todayIST})\nFound ${jobs.length} openings!\n\nTop matches:\n` +
      jobs
        .slice(0, 5)
        .map((j) => `- ${j.title} @ ${j.company} (${j.location})\n  ${j.url}`)
        .join("\n")
  );
}

main();
