import { PUBLIC_METRICS_URL } from "@/lib/api/config";

const PROMETHEUS_BASE = PUBLIC_METRICS_URL;
const SITE_RE = /^[A-Za-z0-9-]{2,16}$/;
const MAX_LINKS = 200;

async function promQuery(query) {
  const url = `${PROMETHEUS_BASE}/query?query=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  if (json.status !== "success") return [];
  return json.data?.result || [];
}

function sumBits(results) {
  if (!results || results.length === 0) return 0;
  return results.reduce((acc, r) => acc + Math.abs(parseFloat(r.value?.[1] || "0")), 0);
}

export async function POST(request) {
  try {
    const { links } = await request.json();
    if (!Array.isArray(links) || links.length === 0) {
      return Response.json({ error: "links array is required" }, { status: 400 });
    }

    if (links.length > MAX_LINKS) {
      return Response.json({ error: `Too many links (max ${MAX_LINKS})` }, { status: 400 });
    }

    // Validate all site names before making any queries
    for (const { site_a, site_b } of links) {
      if (!site_a || !site_b || !SITE_RE.test(site_a) || !SITE_RE.test(site_b)) {
        return Response.json({ error: `Invalid site name: ${site_a}, ${site_b}` }, { status: 400 });
      }
    }

    // Fetch all 4 directions for each link, batched 6 at a time
    const BATCH = 6;
    const results = {};

    for (let i = 0; i < links.length; i += BATCH) {
      const batch = links.slice(i, i + BATCH);
      const settled = await Promise.allSettled(
        batch.map(async ({ site_a, site_b }) => {
          const rackA = site_a.toLowerCase();
          const rackB = site_b.toLowerCase();
          const [inAtoB, outAtoB, inBtoA, outBtoA] = await Promise.all([
            promQuery(`dataplaneInBits{src_rack="${rackA}",dst_rack="${rackB}"}`),
            promQuery(`dataplaneOutBits{src_rack="${rackA}",dst_rack="${rackB}"}`),
            promQuery(`dataplaneInBits{src_rack="${rackB}",dst_rack="${rackA}"}`),
            promQuery(`dataplaneOutBits{src_rack="${rackB}",dst_rack="${rackA}"}`),
          ]);
          return {
            key: `${site_a}-${site_b}`,
            inBps: sumBits(inAtoB) + sumBits(inBtoA),
            outBps: sumBits(outAtoB) + sumBits(outBtoA),
          };
        })
      );

      for (const r of settled) {
        if (r.status === "fulfilled") {
          results[r.value.key] = { inBps: r.value.inBps, outBps: r.value.outBps };
        }
      }
    }

    return Response.json(results);
  } catch {
    return Response.json({ error: "Failed to fetch metrics" }, { status: 502 });
  }
}
