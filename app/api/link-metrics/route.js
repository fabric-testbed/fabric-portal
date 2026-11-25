import { PUBLIC_METRICS_URL } from "@/lib/api/config";

const PROMETHEUS_BASE = PUBLIC_METRICS_URL;
const SITE_RE = /^[A-Za-z0-9-]{2,16}$/;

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

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const siteA = searchParams.get("site_a");
  const siteB = searchParams.get("site_b");

  if (!siteA || !siteB) {
    return Response.json({ error: "site_a and site_b are required" }, { status: 400 });
  }

  if (!SITE_RE.test(siteA) || !SITE_RE.test(siteB)) {
    return Response.json({ error: "Invalid site name" }, { status: 400 });
  }

  const rackA = siteA.toLowerCase();
  const rackB = siteB.toLowerCase();

  try {
    const [inAtoB, outAtoB, inBtoA, outBtoA] = await Promise.all([
      promQuery(`dataplaneInBits{src_rack="${rackA}",dst_rack="${rackB}"}`),
      promQuery(`dataplaneOutBits{src_rack="${rackA}",dst_rack="${rackB}"}`),
      promQuery(`dataplaneInBits{src_rack="${rackB}",dst_rack="${rackA}"}`),
      promQuery(`dataplaneOutBits{src_rack="${rackB}",dst_rack="${rackA}"}`),
    ]);

    return Response.json({
      site_a: siteA,
      site_b: siteB,
      inBps: sumBits(inAtoB) + sumBits(inBtoA),
      outBps: sumBits(outAtoB) + sumBits(outBtoA),
    });
  } catch {
    return Response.json({ error: "Failed to fetch metrics" }, { status: 502 });
  }
}
