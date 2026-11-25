import http from "./httpService";

/**
 * Fetch link metrics for all given links in a single batch request.
 * @param {Array<{site_a: string, site_b: string}>} links
 * @returns {Promise<Record<string, {inBps: number, outBps: number}>>}
 */
export async function getLinkMetricsBatch(links) {
  const { data } = await http.post("/api/link-metrics/batch", { links });
  return data;
}
