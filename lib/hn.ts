type HackerNewsItem = {
  id: number;
  by?: string;
  descendants?: number;
  kids?: number[];
  score?: number;
  time?: number;
  title?: string;
  text?: string;
  type?: string;
  url?: string;
};

export type HNDiscoveredCompany = {
  name: string;
  website: string;
  domain: string | null;
  sourceUrl: string;
  description: string | null;
  launchedAt: Date;
  hackerNewsId: number;
  score: number;
  comments: number;
};

const HN_BASE = "https://hacker-news.firebaseio.com/v0";

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { "User-Agent": "cmo-os/1.0" },
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error(`HN request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

function extractDomain(value: string): string | null {
  try {
    return new URL(value).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

function sanitizeText(text?: string): string | null {
  if (!text) return null;
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim() || null;
}

function looksLikeLaunch(item: HackerNewsItem) {
  const title = item.title?.toLowerCase() ?? "";
  const text = sanitizeText(item.text)?.toLowerCase() ?? "";
  return (
    title.includes("launch") ||
    title.includes("introducing") ||
    title.includes("show hn") ||
    text.includes("we built") ||
    text.includes("we're building") ||
    text.includes("startup")
  );
}

function inferCompanyName(item: HackerNewsItem, domain: string | null) {
  const title = item.title?.replace(/^show hn:\s*/i, "").trim();
  if (title && title.length < 80) return title;
  if (domain) return domain.split(".")[0];
  return `hn-${item.id}`;
}

export async function discoverFromHackerNews(limit = 20): Promise<HNDiscoveredCompany[]> {
  const ids = await fetchJson<number[]>(`${HN_BASE}/newstories.json`);
  const slice = ids.slice(0, Math.max(limit * 3, 60));
  const items = await Promise.all(
    slice.map((id) => fetchJson<HackerNewsItem>(`${HN_BASE}/item/${id}.json`)),
  );

  const discoveries: HNDiscoveredCompany[] = [];
  const seenDomains = new Set<string>();

  for (const item of items) {
    if (!item || item.type !== "story" || !item.url) continue;
    const domain = extractDomain(item.url);
    if (!domain || seenDomains.has(domain)) continue;
    if (!looksLikeLaunch(item)) continue;

    seenDomains.add(domain);
    discoveries.push({
      name: inferCompanyName(item, domain),
      website: item.url,
      domain,
      sourceUrl: `https://news.ycombinator.com/item?id=${item.id}`,
      description: sanitizeText(item.text),
      launchedAt: new Date((item.time ?? Date.now() / 1000) * 1000),
      hackerNewsId: item.id,
      score: item.score ?? 0,
      comments: item.descendants ?? 0,
    });

    if (discoveries.length >= limit) break;
  }

  return discoveries;
}
