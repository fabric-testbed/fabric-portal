"use client";
import React, { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import Topomap from "../../../components/Resource/Topomap";
import { sitesNameMapping } from "../../../assets/data/sites";
import { topomap } from "../../../assets/data/topomap.js";
import sitesParser from "../../../services/parser/sitesParser";
import siteParserLevel2 from "../../../services/parser/siteLevel2Parser";
import facilityPortsParser from "../../../services/parser/facilityPortsParser";
import { getResources } from "../../../services/resourceService.js";
import { facilityPortDescription } from "../../../assets/data/facility-ports-description.js";
import SpinnerWithText from "../../../components/common/SpinnerWithText";
import SiteDetailTable from "../../../components/Resource/SiteDetailTable.jsx";
import FacilityPortTable from "../../../components/Resource/FacilityPortTable.jsx";
import Pagination from "../../../components/common/Pagination";
import _ from "lodash";
import Link from "next/link";
import { Search, ChevronDown } from "lucide-react";
import { getLinkMetricsBatch } from "../../../services/linkMetricsService";

/* ── resource column definitions ── */
const RESOURCE_COLS = [
  { key: "Core",      free: "freeCore",      total: "totalCore",      label: "Cores" },
  { key: "Disk",      free: "freeDisk",      total: "totalDisk",      label: "Disk (GB)" },
  { key: "RAM",       free: "freeRAM",       total: "totalRAM",       label: "RAM (GB)" },
  { key: "GPU",       free: "freeGPU",       total: "totalGPU",       label: "GPU" },
  { key: "NVME",      free: "freeNVME",      total: "totalNVME",      label: "NVME" },
  { key: "SmartNIC",  free: "freeSmartNIC",  total: "totalSmartNIC",  label: "SmartNIC" },
  { key: "SharedNIC", free: "freeSharedNIC", total: "totalSharedNIC", label: "SharedNIC" },
  { key: "FPGA",      free: "freeFPGA",      total: "totalFPGA",      label: "FPGA" },
  { key: "Switch",    free: "freeSwitch",    total: "totalSwitch",    label: "Switch" },
];

const COMPONENT_TOGGLES = ["GPU", "NVME", "SmartNIC", "SharedNIC", "FPGA", "Switch"];

/* ── build acronym→type map from topomap data ── */
const SITE_TYPE_MAP = {};
topomap.nodes.forEach(n => {
  const acronym = sitesNameMapping.shortNameToAcronym[n.name];
  if (acronym) {
    SITE_TYPE_MAP[acronym] = n.type === "us_core" ? "core" : n.type === "international" ? "international" : "edge";
  }
});

/* ── bar color by utilisation threshold ── */
function barColor(used, total) {
  if (total === 0) return "var(--fp-status-neutral-bg)";
  const pct = Math.round((used / total) * 100);
  if (pct > 90) return "#D9534F";
  if (pct > 70) return "#F5C518";
  if (pct > 30) return "#2196C9";
  return "#2E9E5B";
}

/* bar width: show full light-green bar when 0% used but total > 0 */
function barPct(pct, total) {
  if (total === 0) return 0;
  return pct === 0 ? 100 : pct;
}
function barFillColor(pct, used, total) {
  if (total === 0) return "var(--fp-status-neutral-bg)";
  if (pct === 0) return "var(--fp-status-success-bg)";
  return barColor(used, total);
}

/* ── status dot color ── */
function statusDotColor(state) {
  if (state === "Maint") return "#D9534F";
  if (state === "PreMaint" || state === "PartMaint") return "#F5C518";
  return "#2E9E5B";
}

function statusLabel(state) {
  if (state === "Maint") return "Down";
  if (state === "PreMaint") return "Pre-Maint";
  if (state === "PartMaint") return "Part-Maint";
  return "Active";
}

/* ── Link metrics helpers ── */
function buildMetricsLinks() {
  const allLinks = [...topomap.lines, ...topomap.usa_lines_super, ...topomap.international_lines];
  const seen = new Set();
  const result = [];
  for (const { from, to } of allLinks) {
    const a = sitesNameMapping.shortNameToAcronym[from];
    const b = sitesNameMapping.shortNameToAcronym[to];
    if (!a || !b) continue;
    const key = [a, b].sort().join("-");
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ site_a: a, site_b: b, from, to });
  }
  return result;
}

function formatBps(bits) {
  if (bits >= 1e12) return (bits / 1e12).toFixed(1) + " Tbps";
  if (bits >= 1e9) return (bits / 1e9).toFixed(1) + " Gbps";
  if (bits >= 1e6) return (bits / 1e6).toFixed(1) + " Mbps";
  if (bits >= 1e3) return (bits / 1e3).toFixed(0) + " Kbps";
  return bits.toFixed(0) + " bps";
}

function linkTrafficColor(total) {
  if (total > 10e9) return "#e25241";
  if (total > 1e9) return "#ff8542";
  return "#2196C9";
}

function Resources() {
  const [resources, setResources] = useState([]);
  const [allHosts, setAllHosts] = useState([]);
  const [facilityPorts, setFacilityPorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [siteColorMapping, setSiteColorMapping] = useState({});
  const [expandedSites, setExpandedSites] = useState({});
  const [linkMetrics, setLinkMetrics] = useState({});

  // Site panel
  const [selectedSite, setSelectedSite] = useState(null);

  // Filters
  const [typeFilter, setTypeFilter] = useState("all");
  const [componentFilters, setComponentFilters] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Sort
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  // Bottom tabs
  const [bottomTab, setBottomTab] = useState("sites");

  // Facility port state
  const [sortColumn2, setSortColumn2] = useState({ path: "site", order: "desc" });
  const [currentPage2, setCurrentPage2] = useState(1);
  const [searchQuery2, setSearchQuery2] = useState("");

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const [{ data: res1 }, { data: res2 }] = await Promise.all([
          getResources(1, null, null, "sites,facility_ports"),
          getResources(2, null, null, "hosts"),
        ]);
        const parsedSites = sitesParser(res1.data[0], sitesNameMapping.acronymToShortName, "level1");
        const parsedFacilityPorts = facilityPortsParser(res1.data[0], facilityPortDescription);
        const parsedLevel2 = siteParserLevel2(res2.data[0], null, sitesNameMapping.acronymToShortName);
        setResources(parsedSites.parsedSites);
        setSiteColorMapping(parsedSites.siteColorMapping);
        setFacilityPorts(parsedFacilityPorts);
        setAllHosts(parsedLevel2.hosts);
        if (parsedSites.parsedSites.length > 0) {
          setSelectedSite(parsedSites.parsedSites.find(s => s.name === "STAR") || parsedSites.parsedSites[0]);
        }
      } catch (err) {
        console.error("Failed to load resources:", err);
        toast.error("Failed to load resource data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchResources();

    // Fetch link metrics (non-blocking)
    const metricsLinks = buildMetricsLinks();
    if (metricsLinks.length > 0) {
      getLinkMetricsBatch(metricsLinks.map(l => ({ site_a: l.site_a, site_b: l.site_b })))
        .then(data => setLinkMetrics(data))
        .catch(() => {});
    }
  }, []);

  /* ── Testbed summary (exclude EDUKY) ── */
  const summary = useMemo(() => {
    const s = {};
    RESOURCE_COLS.forEach(c => { s[c.free] = 0; s[c.total] = 0; });
    resources.filter(r => r.name !== "EDUKY").forEach(r => {
      RESOURCE_COLS.forEach(c => {
        s[c.free] += r[c.free] || 0;
        s[c.total] += r[c.total] || 0;
      });
    });
    return s;
  }, [resources]);

  /* ── Filtered & sorted sites ── */
  const filteredSites = useMemo(() => {
    let list = resources;
    if (typeFilter !== "all") {
      list = list.filter(r => (SITE_TYPE_MAP[r.name] || "edge") === typeFilter);
    }
    for (const comp of componentFilters) {
      list = list.filter(r => r[`free${comp}`] > 0);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(r => {
        const shortName = sitesNameMapping.acronymToShortName[r.name] || "";
        return r.name.toLowerCase().includes(q) || shortName.toLowerCase().includes(q);
      });
    }
    list = [...list].sort((a, b) => {
      let aVal, bVal;
      if (sortField === "name") {
        aVal = a.name.toLowerCase();
        bVal = b.name.toLowerCase();
      } else {
        aVal = a[sortField] || 0;
        bVal = b[sortField] || 0;
      }
      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [resources, typeFilter, componentFilters, searchQuery, sortField, sortOrder]);

  const toggleSiteExpand = (siteName, e) => {
    e.stopPropagation();
    setExpandedSites(prev => ({ ...prev, [siteName]: !prev[siteName] }));
  };

  const getHostsForSite = (siteName) => allHosts.filter(h => h.Site === siteName);

  const getHostStatus = (host, siteData) => {
    if (siteData && siteData.workers) {
      for (const worker of siteData.workers) {
        if (host.Name === Object.keys(worker)[0]) {
          return Object.values(worker)[0].state;
        }
      }
    }
    return host.state || "Active";
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const toggleComponent = (comp) => {
    setComponentFilters(prev =>
      prev.includes(comp) ? prev.filter(c => c !== comp) : [...prev, comp]
    );
  };

  const handleSiteSelect = (name) => {
    const acronym = sitesNameMapping.shortNameToAcronym[name];
    const site = resources.find(r => r.name === acronym);
    if (site) setSelectedSite(site);
  };

  const handleRowClick = (site) => {
    setSelectedSite(site);
  };

  /* ── Facility ports ── */
  const getFPData = () => {
    let filtered = facilityPorts;
    if (searchQuery2) {
      filtered = facilityPorts.filter(p =>
        p.name.toLowerCase().includes(searchQuery2.toLowerCase()) ||
        (p.site && p.site.toLowerCase().includes(searchQuery2.toLowerCase()))
      );
    }
    let sorted = [];
    if (Array.isArray(sortColumn2.path)) {
      sorted = _.orderBy(filtered, [sortColumn2.path[0]], [sortColumn2.order]);
    } else {
      sorted = _.orderBy(filtered, [sortColumn2.path], [sortColumn2.order]);
    }
    const paginated = sorted.slice((currentPage2 - 1) * 10, currentPage2 * 10);
    return { totalFPCount: filtered.length, facilityPortData: paginated };
  };

  const { totalFPCount, facilityPortData } = getFPData();

  const handleFacilityPageChange = (page, pagesCount) => {
    if (page === -1 && currentPage2 > 1) setCurrentPage2(currentPage2 - 1);
    else if (page === -2 && currentPage2 < pagesCount) setCurrentPage2(currentPage2 + 1);
    else setCurrentPage2(page);
  };

  const siteCount = resources.length;

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "50vh" }}>
        <SpinnerWithText text="Loading resources..." />
      </div>
    );
  }

  return (
    <div className="res-page">
      {/* ── Header ── */}
      <div className="res-header">
        <div>
          <h1>Testbed resources</h1>
          <p className="res-subtitle">{siteCount} sites · click a row or marker to inspect a site</p>
        </div>
        <a
          href="https://public-metrics.fabric-testbed.net/"
          target="_blank"
          rel="noopener noreferrer"
          className="res-metrics-link"
        >
          Measurement metrics →
        </a>
      </div>

      {/* ── Testbed Resource Summary ── */}
      <section className="res-summary-card">
        <div className="res-summary-header">
          <span className="res-summary-heading">TESTBED RESOURCE SUMMARY</span>
          <span className="res-summary-note">used / total · EDUKY is a dedicated educational rack and is excluded</span>
        </div>
        <div className="res-summary-grid">
          {RESOURCE_COLS.map(col => {
            const free = summary[col.free];
            const total = summary[col.total];
            const used = total - free;
            const pct = total > 0 ? Math.round((used / total) * 100) : 0;
            const color = barColor(used, total);
            return (
              <div key={col.key} className="res-summary-cell">
                <div className="res-summary-label">{col.label}</div>
                <div className="res-summary-value font-mono">
                  {used} <span className="res-summary-slash">/ {total}</span>
                </div>
                <div className="res-bar-track-4">
                  <div className="res-bar-fill" style={{ width: `${barPct(pct, total)}%`, background: barFillColor(pct, used, total) }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Map + Site Panel ── */}
      <div className="res-map-panel">
        <div className="res-map-col">
          <Topomap
            onNodeChange={handleSiteSelect}
            siteColorMapping={siteColorMapping}
            linkMetrics={linkMetrics}
            mapHeight={420}
          />
        </div>
        <section className="res-site-panel">
          {selectedSite ? (
            <>
              {/* Panel header */}
              <div className="res-sp-header">
                <Link href={`/resources/sites/${selectedSite.name}`} className="res-sp-acr font-mono">{selectedSite.name}</Link>
                <span className="res-sp-name">{sitesNameMapping.acronymToLongName[selectedSite.name] || selectedSite.name}</span>
                <div style={{ flex: 1 }} />
                <span className="res-sp-status">
                  <span className="res-sp-dot" style={{ background: statusDotColor(selectedSite.status?.state) }} />
                  <span>{statusLabel(selectedSite.status?.state)}</span>
                </span>
              </div>

              {/* Panel resource grid */}
              {selectedSite.status?.state === "Maint" ? (
                <div className="res-sp-maint">
                  This site is currently down for maintenance. Check the{" "}
                  <a href="https://learn.fabric-testbed.net/forums/forum/fabric-announcements/" target="_blank" rel="noopener noreferrer">FABRIC announcements</a>{" "}
                  for updates.
                </div>
              ) : (
                <>
                  <div className="res-sp-grid-header">
                    <span>Resource</span>
                    <span style={{ textAlign: "right", gridColumn: "span 2" }}>Used / total</span>
                  </div>
                  {RESOURCE_COLS.map(col => {
                    const free = selectedSite[col.free] || 0;
                    const total = selectedSite[col.total] || 0;
                    const used = total - free;
                    const pct = total > 0 ? Math.round((used / total) * 100) : 0;
                    const color = barColor(used, total);
                    return (
                      <div key={col.key} className="res-sp-row">
                        <span className="res-sp-row-label">{col.label}</span>
                        <span className="res-sp-row-bar">
                          <span className="res-bar-track-8">
                            <span className="res-bar-fill" style={{ width: `${barPct(pct, total)}%`, background: barFillColor(pct, used, total) }} />
                          </span>
                        </span>
                        <span className="res-sp-row-val font-mono">{used} <span style={{ color: "var(--fp-faint)" }}>/ {total}</span></span>
                      </div>
                    );
                  })}
                </>
              )}

              {/* Panel footer */}
              <Link href={`/resources/sites/${selectedSite.name}`} className="res-sp-footer">
                Full site detail →
              </Link>
            </>
          ) : (
            <div className="res-sp-empty">Click a site on the map or in the table below.</div>
          )}
        </section>
      </div>

      {/* ── Bottom tabs ── */}
      <div style={{ display: "flex", gap: 0, borderBottom: "2px solid var(--fp-border)", marginBottom: 12 }}>
        {[
          { key: "sites", label: `Sites (${filteredSites.length})` },
          { key: "links", label: `Links${Object.keys(linkMetrics).length ? ` (${buildMetricsLinks().filter(l => linkMetrics[`${l.site_a}-${l.site_b}`]).length})` : ""}` },
          { key: "ports", label: `Facility Ports (${totalFPCount})` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setBottomTab(tab.key)}
            style={{
              padding: "8px 20px",
              fontSize: 12,
              fontWeight: 600,
              border: "none",
              borderBottom: bottomTab === tab.key ? "2px solid var(--fp-blue)" : "2px solid transparent",
              background: "none",
              color: bottomTab === tab.key ? "var(--fp-blue)" : "var(--fp-faint)",
              cursor: "pointer",
              marginBottom: -2,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Sites tab ── */}
      {bottomTab === "sites" && (
      <>
      <div className="res-filters">
        <span className="res-filters-heading">SITES ({filteredSites.length})</span>
        <div className="res-type-seg">
          {["all", "core", "edge", "international"].map(t => (
            <button
              key={t}
              className={typeFilter === t ? "active" : ""}
              onClick={() => setTypeFilter(t)}
            >
              {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <span className="res-comp-label">Component available</span>
        <div className="res-comp-btns">
          {COMPONENT_TOGGLES.map(comp => (
            <button
              key={comp}
              className={componentFilters.includes(comp) ? "active" : ""}
              onClick={() => toggleComponent(comp)}
            >
              {comp}
            </button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <div className="res-search-box">
          <Search size={13} />
          <input
            placeholder="Search by site name"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ── Sites table ── */}
      <div className="res-sites-table-wrap">
        <div className="res-sites-table">
          {/* Header */}
          <div className="res-st-header">
            <span className="res-st-col-expand" />
            <span className="res-st-col-site" onClick={() => handleSort("name")}>Site</span>
            {RESOURCE_COLS.map(col => (
              <span key={col.key} onClick={() => handleSort(col.free)}>{col.label}</span>
            ))}
          </div>

          {/* Rows */}
          {filteredSites.map(site => {
            const isSelected = selectedSite && selectedSite.name === site.name;
            const isExpanded = !!expandedSites[site.name];
            const siteHosts = isExpanded ? getHostsForSite(site.name) : [];
            return (
              <div key={site.name}>
                <div
                  className={`res-st-row${isSelected ? " selected" : ""}`}
                  onClick={() => handleRowClick(site)}
                >
                  <span className="res-st-col-expand" onClick={(e) => toggleSiteExpand(site.name, e)}>
                    <ChevronDown size={14} style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.15s", color: "var(--fp-faint)" }} />
                  </span>
                  <span className="res-st-col-site">
                    <Link href={`/resources/sites/${site.name}`} onClick={e => e.stopPropagation()} className="font-mono">
                      {site.name}
                    </Link>
                  </span>
                  {RESOURCE_COLS.map(col => {
                    const free = site[col.free] || 0;
                    const total = site[col.total] || 0;
                    const used = total - free;
                    const pct = total > 0 ? Math.round((used / total) * 100) : 0;
                    const color = barColor(used, total);
                    const fg = total === 0 ? "var(--fp-faint)" : "var(--fp-ink-body)";
                    return (
                      <span key={col.key} className="res-st-col-res">
                        <span className="res-st-minibar">
                          <span className="res-bar-fill" style={{ width: `${barPct(pct, total)}%`, background: barFillColor(pct, used, total) }} />
                        </span>
                        <span className="font-mono" style={{ color: fg }}>{used} <span style={{ color: "var(--fp-faint)" }}>/ {total}</span></span>
                      </span>
                    );
                  })}
                </div>
                {isExpanded && (
                  <div className="res-st-expand">
                    {/* Site Resource Summary */}
                    <div className="res-st-expand-section">
                      <div className="res-st-expand-label">Site Resource Summary</div>
                      <SiteDetailTable data={site} status={site.status} />
                    </div>
                    {/* Host Resources */}
                    {siteHosts.length > 0 && (
                      <div className="res-st-expand-section">
                        <div className="res-st-expand-label">
                          Host Resources
                          <span className="res-st-host-chip">{siteHosts.length} hosts</span>
                        </div>
                        {siteHosts.map((host, i) => {
                          const hostState = getHostStatus(host, site);
                          return (
                            <div key={i} className="res-st-host-card">
                              <div className="res-st-host-header">
                                <span className="font-mono" style={{ fontWeight: 500 }}>{host.Name}</span>
                                <span className="res-st-host-status">
                                  <span className="res-st-host-dot" style={{ background: statusDotColor(hostState) }} />
                                  {statusLabel(hostState)}
                                </span>
                              </div>
                              <SiteDetailTable data={host} status={{ state: hostState }} />
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <div style={{ padding: "8px 14px 12px" }}>
                      <Link href={`/resources/sites/${site.name}`} style={{ fontSize: 12, color: "var(--fp-blue)", textDecoration: "none", fontWeight: 500 }}>
                        Full site detail →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filteredSites.length === 0 && (
            <div className="res-st-empty">No sites match your filters.</div>
          )}
        </div>
      </div>

      </>
      )}

      {/* ── Links tab ── */}
      {bottomTab === "links" && (
        <div className="res-fp-card">
          <div className="res-fp-table-outer">
            {Object.keys(linkMetrics).length === 0 ? (
              <div className="res-st-empty">Loading link traffic data...</div>
            ) : (
            <div className="res-fp-scroll">
              <div className="res-fp-grid" style={{ gridTemplateColumns: "minmax(180px, 2fr) minmax(80px, 0.7fr) minmax(80px, 0.7fr) minmax(80px, 0.7fr) minmax(120px, 1fr)" }}>
                {/* Column headers */}
                <span className="res-fp-th">Link</span>
                <span className="res-fp-th" style={{ justifyContent: "flex-end" }}>In</span>
                <span className="res-fp-th" style={{ justifyContent: "flex-end" }}>Out</span>
                <span className="res-fp-th" style={{ justifyContent: "flex-end" }}>Total</span>
                <span className="res-fp-th">Traffic</span>

                {/* Rows */}
                {(() => {
                  const rows = buildMetricsLinks()
                    .map(l => {
                      const m = linkMetrics[`${l.site_a}-${l.site_b}`];
                      return { ...l, inBps: m?.inBps || 0, outBps: m?.outBps || 0, total: (m?.inBps || 0) + (m?.outBps || 0) };
                    })
                    .sort((a, b) => b.total - a.total);
                  const maxTotal = rows.reduce((max, l) => Math.max(max, l.total), 1);
                  return rows.map(l => {
                    const barPctVal = maxTotal > 0 ? Math.max((l.total / maxTotal) * 100, l.total > 0 ? 2 : 0) : 0;
                    return (
                      <React.Fragment key={`${l.site_a}-${l.site_b}`}>
                        <span className="res-fp-td">
                          <span className="font-mono" style={{ fontWeight: 500 }}>{l.from}</span>
                          <span style={{ color: "var(--fp-faint)", margin: "0 4px" }}>—</span>
                          <span className="font-mono" style={{ fontWeight: 500 }}>{l.to}</span>
                        </span>
                        <span className="res-fp-td font-mono" style={{ justifyContent: "flex-end" }}>{formatBps(l.inBps)}</span>
                        <span className="res-fp-td font-mono" style={{ justifyContent: "flex-end" }}>{formatBps(l.outBps)}</span>
                        <span className="res-fp-td font-mono" style={{ justifyContent: "flex-end" }}>{formatBps(l.total)}</span>
                        <span className="res-fp-td">
                          <div style={{ width: "100%", height: 6, background: "var(--fp-status-neutral-bg)", borderRadius: 3, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: `${barPctVal}%`, background: linkTrafficColor(l.total), borderRadius: 3, transition: "width 0.3s" }} />
                          </div>
                        </span>
                      </React.Fragment>
                    );
                  });
                })()}
              </div>

              {buildMetricsLinks().length === 0 && (
                <div className="res-st-empty">No link data available.</div>
              )}
            </div>
            )}
          </div>
        </div>
      )}

      {/* ── Facility Ports tab ── */}
      {bottomTab === "ports" && (
      <>
      <div className="res-fp-card">
        <FacilityPortTable
          facilityPorts={facilityPortData}
          totalCount={totalFPCount}
          sortColumn={sortColumn2}
          value={searchQuery2}
          onChange={(q) => { setSearchQuery2(q); setCurrentPage2(1); }}
          onSort={(col) => setSortColumn2(col)}
        />
      </div>
      <Pagination
        itemsCount={totalFPCount}
        pageSize={10}
        currentPage={currentPage2}
        onPageChange={handleFacilityPageChange}
      />
      </>
      )}
    </div>
  );
}

export default Resources;
