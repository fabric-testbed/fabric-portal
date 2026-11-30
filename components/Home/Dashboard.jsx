"use client";
import React, { useState, useEffect } from "react";
import CountUp from "react-countup";
import safeParse from "@/utils/safeHtml";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { getCoreApiMetrics, getOrchestratorMetrics } from "@/services/metricsService";
import { getPublications } from "@/services/publicationService";
import { getResources } from "@/services/resourceService";
import { sitesNameMapping } from "@/assets/data/sites";
import sitesParser from "@/services/parser/sitesParser";
import { default as portalData } from "@/services/portalData.json";

// ── Shared primitives ────────────────────────────────────────────────

function AvailabilityBar({ pct, height = 6 }) {
  let fill = "#2196C9";
  if (pct < 15) fill = "#D9534F";
  else if (pct < 35) fill = "#F5C518";
  return (
    <div style={{ height, background: "var(--fp-status-neutral-bg)", width: "100%" }}>
      <div style={{ height: "100%", width: `${Math.min(pct, 100)}%`, background: fill }} />
    </div>
  );
}

function UtilisationBar({ pct, height = 6 }) {
  let fill = "#2E9E5B";
  if (pct > 90) fill = "#D9534F";
  else if (pct > 70) fill = "#F5C518";
  else if (pct > 30) fill = "#2196C9";
  // pct 0–30: green (plenty available)
  const barPct = pct === 0 ? 100 : Math.min(pct, 100);
  const bgColor = pct === 0 ? "var(--fp-status-success-bg)" : "var(--fp-status-neutral-bg)";
  return (
    <div style={{ height, background: bgColor, width: "100%" }}>
      <div style={{ height: "100%", width: `${barPct}%`, background: pct === 0 ? "var(--fp-status-success-bg)" : fill }} />
    </div>
  );
}

function StatusChip({ label }) {
  return (
    <span className="dash-status-chip">{label}</span>
  );
}

// ── Resource meter config ────────────────────────────────────────────

const RESOURCE_KEYS = [
  { label: "Cores", fk: "freeCore", tk: "totalCore", unit: "cores" },
  { label: "RAM", fk: "freeRAM", tk: "totalRAM", unit: "GB" },
  { label: "Disk", fk: "freeDisk", tk: "totalDisk", unit: "GB" },
  { label: "SharedNIC", fk: "freeSharedNIC", tk: "totalSharedNIC", unit: "units" },
  { label: "GPU", fk: "freeGPU", tk: "totalGPU", unit: "GPUs" },
  { label: "NVME", fk: "freeNVME", tk: "totalNVME", unit: "drives" },
  { label: "SmartNIC", fk: "freeSmartNIC", tk: "totalSmartNIC", unit: "units" },
  { label: "FPGA", fk: "freeFPGA", tk: "totalFPGA", unit: "units" },
  { label: "Switch", fk: "freeSwitch", tk: "totalSwitch", unit: "switches" },
];

// ── Dashboard component ──────────────────────────────────────────────

export default function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [resources, setResources] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [refreshTime, setRefreshTime] = useState(null);

  // Fetch all data
  useEffect(() => {
    async function fetchAll() {
      // Metrics
      try {
        const [{ data: core }, { data: orch }, { data: pubs }] = await Promise.all([
          getCoreApiMetrics(),
          getOrchestratorMetrics(),
          getPublications(),
        ]);
        const c = core.results[0];
        const s = orch.results[0];
        setMetrics({
          totalSlices: s.slices.active_cumulative + s.slices.non_active_cumulative,
          activeSlices: s.slices.active_cumulative,
          totalUsers: c.users.active_cumulative,
          totalProjects: c.projects.active_cumulative + c.projects.non_active_cumulative,
          publications: pubs.count || 0,
        });
      } catch {
        // Fail silently
      }

      // Resources
      try {
        const { data: res } = await getResources(1, null, null, "sites");
        const parsedObj = sitesParser(res.data[0], sitesNameMapping.acronymToShortName);
        setResources(parsedObj.parsedSites);
        setRefreshTime(new Date());
      } catch {
        // Resources may require auth
      }

      // Facility updates
      try {
        const res = await fetch("/api/announcements?announcement_type=facility&is_active=true&offset=0&limit=5");
        if (res.ok) {
          const data = await res.json();
          setUpdates((data.results || []).map(u => ({
            ...u,
            display_date: u.display_date?.substring(0, 10),
          })));
        }
      } catch {
        // Non-critical
      }
    }
    fetchAll();
  }, []);

  // Aggregate resource totals
  const totals = {};
  for (const key of RESOURCE_KEYS) {
    totals[key.label] = { free: 0, total: 0 };
  }
  for (const site of resources) {
    if (site.status?.state === "Maint") continue;
    for (const key of RESOURCE_KEYS) {
      totals[key.label].free += site[key.fk] || 0;
      totals[key.label].total += site[key.tk] || 0;
    }
  }

  const [siteSort, setSiteSort] = useState("loaded"); // "loaded" | "available"
  const [siteMetric, setSiteMetric] = useState("core"); // resource key for sorting

  const SITE_METRIC_OPTIONS = [
    { value: "core", label: "Core", fk: "freeCore", tk: "totalCore" },
    { value: "ram", label: "RAM", fk: "freeRAM", tk: "totalRAM" },
    { value: "disk", label: "Disk", fk: "freeDisk", tk: "totalDisk" },
    { value: "gpu", label: "GPU", fk: "freeGPU", tk: "totalGPU" },
    { value: "smartnic", label: "SmartNIC", fk: "freeSmartNIC", tk: "totalSmartNIC" },
    { value: "sharednic", label: "SharedNIC", fk: "freeSharedNIC", tk: "totalSharedNIC" },
    { value: "nvme", label: "NVME", fk: "freeNVME", tk: "totalNVME" },
    { value: "fpga", label: "FPGA", fk: "freeFPGA", tk: "totalFPGA" },
    { value: "switch", label: "Switch", fk: "freeSwitch", tk: "totalSwitch" },
  ];

  const currentMetric = SITE_METRIC_OPTIONS.find(m => m.value === siteMetric);

  // Sites with utilization computed for selected metric
  const sitesWithUtil = [...resources]
    .filter(s => s.status?.state !== "Maint" && (s[currentMetric.tk] || 0) > 0 && s.name !== "EDUKY")
    .map(s => {
      const total = s[currentMetric.tk] || 0;
      const free = s[currentMetric.fk] || 0;
      return { ...s, util: total > 0 ? Math.round(((total - free) / total) * 100) : 0 };
    });

  const sortedSites = siteSort === "loaded"
    ? sitesWithUtil.sort((a, b) => b.util - a.util).slice(0, 12)
    : sitesWithUtil.sort((a, b) => a.util - b.util).slice(0, 12);

  const kpis = metrics ? [
    { label: "TOTAL SLICES", value: metrics.totalSlices, sub: "since testbed launch" },
    { label: "ACTIVE SLICES", value: metrics.activeSlices, sub: "running right now" },
    { label: "TOTAL USERS", value: metrics.totalUsers, sub: "enrolled identities" },
    { label: "TOTAL PROJECTS", value: metrics.totalProjects, sub: "across all institutions", href: "/experiments/projects" },
    { label: "USER PUBLICATIONS", value: metrics.publications, sub: "utilizing FABRIC services", href: "https://www.whatisfabric.net/research/publications", external: true },
  ] : [];

  const formatTime = (d) => {
    if (!d) return "";
    const day = d.getDate();
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()} · ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")} UTC`;
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1>Testbed overview</h1>
          <span className="dash-header-meta">
            Control-plane data refreshed {formatTime(refreshTime)} · FABRIC Portal {portalData.version}
          </span>
        </div>
      </div>

      {/* KPI row */}
      {metrics && (
        <div className="dash-kpi-row">
          {kpis.map((kpi) => {
            const inner = (
              <>
                <div className="dash-kpi-label">
                  {kpi.label}
                  {kpi.external && <ExternalLink size={10} style={{ marginLeft: 4, opacity: 0.5, verticalAlign: "middle" }} />}
                </div>
                <div className="dash-kpi-value">
                  <CountUp end={kpi.value} duration={1.2} separator="," />
                </div>
                <div className="dash-kpi-sub">
                  <span className="dash-kpi-dot" />
                  {kpi.sub}
                </div>
              </>
            );
            return kpi.external ? (
              <a key={kpi.label} href={kpi.href} target="_blank" rel="noopener noreferrer" className="dash-kpi dash-kpi--link">
                {inner}
              </a>
            ) : kpi.href ? (
              <Link key={kpi.label} href={kpi.href} className="dash-kpi dash-kpi--link">
                {inner}
              </Link>
            ) : (
              <div key={kpi.label} className="dash-kpi">
                {inner}
              </div>
            );
          })}
        </div>
      )}

      {/* Two-column layout */}
      <div className="dash-columns">
        {/* Left: Testbed Capacity */}
        <div className="dash-left">
          {/* Capacity meters */}
          <div className="dash-section-card">
            <div className="dash-section-header">
              <span className="dash-section-title">TESTBED CAPACITY</span>
              <span className="dash-section-meta">used / total across all sites</span>
              <Link href="/resources/overview" className="dash-section-action">
                View All <ArrowRight size={12} />
              </Link>
            </div>
            <div className="dash-meters-grid">
              {RESOURCE_KEYS.map(({ label, unit }) => {
                const { free, total } = totals[label];
                const used = total - free;
                const pct = total > 0 ? Math.round((used / total) * 100) : 0;
                return (
                  <div key={label} className="dash-meter">
                    <div className="dash-meter-head">
                      <span className="dash-meter-label">{label}</span>
                      <span className="dash-meter-pct">{pct}%</span>
                    </div>
                    <UtilisationBar pct={pct} height={6} />
                    <div className="dash-meter-detail">
                      {Intl.NumberFormat("en-US").format(used)} / {Intl.NumberFormat("en-US").format(total)} {unit}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sites by utilisation */}
          <div className="dash-section-card">
            <div className="dash-section-header">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 0, background: "var(--fp-surface-alt)", borderRadius: 3, overflow: "hidden", flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => setSiteSort("loaded")}
                  style={{
                    fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase",
                    padding: "4px 10px", border: "none", cursor: "pointer",
                    background: siteSort === "loaded" ? "#1A73B5" : "transparent",
                    color: siteSort === "loaded" ? "#fff" : "var(--fp-muted)",
                  }}
                >Most Loaded</button>
                <button
                  type="button"
                  onClick={() => setSiteSort("available")}
                  style={{
                    fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase",
                    padding: "4px 10px", border: "none", cursor: "pointer",
                    background: siteSort === "available" ? "#1A73B5" : "transparent",
                    color: siteSort === "available" ? "#fff" : "var(--fp-muted)",
                  }}
                >Most Available</button>
              </span>
              <select
                value={siteMetric}
                onChange={(e) => setSiteMetric(e.target.value)}
                style={{
                  marginLeft: "auto", fontSize: 11, fontWeight: 600, color: "var(--fp-muted)",
                  border: "1px solid var(--fp-border)", background: "var(--fp-surface)", padding: "3px 6px",
                  cursor: "pointer", outline: "none",
                }}
              >
                {SITE_METRIC_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label} utilisation</option>
                ))}
              </select>
            </div>
            <div className="dash-sites-list">
              {sortedSites.map((site) => (
                <Link
                  key={site.name}
                  href={`/resources/sites/${site.name}`}
                  className="dash-site-row"
                >
                  <span className="dash-site-acr">{site.name}</span>
                  <span className="dash-site-name">
                    {sitesNameMapping.acronymToShortName[site.name] || site.name}
                  </span>
                  <div className="dash-site-bar">
                    <UtilisationBar pct={site.util} height={6} />
                  </div>
                  <span className="dash-site-pct">{site.util}%</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Facility Updates */}
        <div className="dash-right">
          <div className="dash-section-card dash-updates-card">
            <div className="dash-section-header">
              <span className="dash-section-title">FACILITY UPDATES</span>
            </div>
            <div className="dash-updates-body">
              {updates.length === 0 && (
                <div className="dash-empty">No facility updates available.</div>
              )}
              {updates.map((update, idx) => (
                <div key={idx} className="dash-update">
                  <div className="dash-update-meta">
                    <StatusChip label="FACILITY" />
                    <span className="dash-update-date">{update.display_date}</span>
                  </div>
                  <div className="dash-update-title">{update.title}</div>
                  <div className="dash-update-body">{safeParse(update.content || "")}</div>
                  {update.link && (
                    <a href={update.link} target="_blank" rel="noopener noreferrer" className="dash-update-link">
                      Learn More <ArrowRight size={12} />
                    </a>
                  )}
                </div>
              ))}
            </div>
            <div className="dash-updates-footer">
              <a href={portalData.learnArticles?.fabricReleaseNotes || "#"} target="_blank" rel="noopener noreferrer" className="dash-update-link">
                All facility updates &amp; release notes <ArrowRight size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
