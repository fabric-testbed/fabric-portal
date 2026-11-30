import React, { useState, useMemo } from "react";
import { ChevronDown, ChevronRight, Search, Terminal } from "lucide-react";

const thStyle = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "var(--fp-faint)",
  background: "var(--fp-surface-alt)",
  padding: "7px 10px",
  borderBottom: "2px solid var(--fp-border)",
  textAlign: "left",
  whiteSpace: "nowrap",
  cursor: "pointer",
  userSelect: "none",
  position: "sticky",
  top: 0,
  zIndex: 1,
};

const tdStyle = {
  fontSize: 12,
  color: "var(--fp-ink-body)",
  padding: "6px 10px",
  borderBottom: "1px solid var(--fp-border-soft)",
  verticalAlign: "middle",
};

const typeBadge = (type) => {
  const map = {
    VM: { bg: "rgba(26,115,181,0.12)", color: "var(--fp-blue)" },
    Switch: { bg: "rgba(26,115,181,0.12)", color: "var(--fp-blue)" },
    Facility: { bg: "rgba(155,163,174,0.12)", color: "var(--fp-muted)" },
    SharedNIC: { bg: "rgba(0,142,122,0.12)", color: "#008e7a" },
    SmartNIC: { bg: "rgba(0,142,122,0.12)", color: "#008e7a" },
    GPU: { bg: "rgba(46,125,50,0.12)", color: "#2e7d32" },
    FPGA: { bg: "rgba(123,31,162,0.12)", color: "#7b1fa2" },
    NVME: { bg: "rgba(212,160,23,0.12)", color: "#D4A017" },
    Storage: { bg: "rgba(212,160,23,0.12)", color: "#D4A017" },
    L2Bridge: { bg: "rgba(30,122,69,0.12)", color: "var(--fp-status-success-fg)" },
    L2PTP: { bg: "rgba(30,122,69,0.12)", color: "var(--fp-status-success-fg)" },
    L2STS: { bg: "rgba(30,122,69,0.12)", color: "var(--fp-status-success-fg)" },
    FABNetv4: { bg: "rgba(30,122,69,0.12)", color: "var(--fp-status-success-fg)" },
    FABNetv6: { bg: "rgba(30,122,69,0.12)", color: "var(--fp-status-success-fg)" },
    FABNetv4Ext: { bg: "rgba(30,122,69,0.12)", color: "var(--fp-status-success-fg)" },
    FABNetv6Ext: { bg: "rgba(30,122,69,0.12)", color: "var(--fp-status-success-fg)" },
  };
  const c = map[type] || { bg: "rgba(155,163,174,0.10)", color: "var(--fp-muted)" };
  return {
    display: "inline-block",
    fontSize: 10,
    fontWeight: 600,
    padding: "2px 6px",
    textTransform: "uppercase",
    letterSpacing: ".02em",
    background: c.bg,
    color: c.color,
  };
};

function parseCapacityHints(hintsStr) {
  if (!hintsStr) return null;
  try {
    const hints = JSON.parse(hintsStr);
    const it = hints.instance_type || "";
    if (!it) return null;
    const arr = it.split(".");
    return { core: parseInt(arr[1]?.slice(1)) || 0, ram: parseInt(arr[2]?.slice(1)) || 0, disk: parseInt(arr[3]?.slice(1)) || 0 };
  } catch { return null; }
}

function parseModelForTable(modelStr) {
  let model;
  try { model = JSON.parse(modelStr); } catch { return { vms: [], components: [], networks: [] }; }
  if (!model.nodes || !model.edges) return { vms: [], components: [], networks: [] };

  const nodesById = {};
  model.nodes.forEach(n => { nodesById[n.id] = n; });

  // Build neighbor map from "has" edges (direction-agnostic)
  const hasNeighbors = {};
  (model.edges || []).forEach(e => {
    if (e.Class === "has") {
      if (!hasNeighbors[e.source]) hasNeighbors[e.source] = [];
      if (!hasNeighbors[e.target]) hasNeighbors[e.target] = [];
      hasNeighbors[e.source].push(e.target);
      hasNeighbors[e.target].push(e.source);
    }
  });

  const vms = [];
  const components = [];
  const networks = [];

  model.nodes.forEach(node => {
    if (node.Type === "VM" || node.Type === "Switch") {
      const caps = parseCapacityHints(node.CapacityHints) || (node.Capacities ? (() => { try { return JSON.parse(node.Capacities); } catch { return null; } })() : null);
      vms.push({
        id: node.id,
        name: node.Name,
        type: node.Type,
        site: node.Site || "",
        mgmtIp: node.MgmtIp || "",
        imageRef: node.ImageRef || "",
        core: caps?.core || 0,
        ram: caps?.ram || 0,
        disk: caps?.disk || 0,
        children: [],
      });
    } else if (node.Class === "Component" && ["SharedNIC", "SmartNIC", "GPU", "FPGA", "NVME", "Storage"].includes(node.Type)) {
      components.push({
        id: node.id,
        name: node.Name,
        type: node.Type,
        model: node.Model || "",
      });
    } else if (node.Class === "NetworkService" && !["OVS", "P4", "VLAN"].includes(node.Type)) {
      networks.push({
        id: node.id,
        name: node.Name,
        type: node.Type,
        site: node.Site || "",
      });
    } else if (node.Type === "Facility") {
      vms.push({
        id: node.id,
        name: node.Name,
        type: "Facility",
        site: node.Site || "",
        mgmtIp: "",
        imageRef: "",
        core: 0, ram: 0, disk: 0,
        children: [],
      });
    }
  });

  // BFS through "has" neighbors to find the nearest VM/Switch/Facility
  const vmIds = new Set(vms.map(v => String(v.id)));
  function findAncestorVm(startId) {
    const visited = new Set([String(startId)]);
    const queue = hasNeighbors[startId] || [];
    for (let i = 0; i < queue.length; i++) {
      const nid = String(queue[i]);
      if (visited.has(nid)) continue;
      visited.add(nid);
      if (vmIds.has(nid)) return nid;
      // Continue through intermediate nodes (e.g. NetworkService)
      (hasNeighbors[queue[i]] || []).forEach(next => {
        if (!visited.has(String(next))) queue.push(next);
      });
    }
    return null;
  }

  // Attach components to their ancestor VMs
  components.forEach(c => {
    const ancestorId = findAncestorVm(c.id);
    const vm = ancestorId ? vms.find(v => String(v.id) === ancestorId) : null;
    if (vm) vm.children.push(c);
  });

  return { vms, components, networks };
}

export default function SliceTableView({ sliceModel, sliceState, onNodeSelect, onOpenModal }) {
  const [filter, setFilter] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [expandedIds, setExpandedIds] = useState(new Set());

  const { vms, networks } = useMemo(() => parseModelForTable(sliceModel), [sliceModel]);

  const toggleExpand = (id) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortIndicator = (key) => sortKey === key ? (sortDir === "asc" ? " ↑" : " ↓") : "";

  const lowerFilter = filter.toLowerCase();
  const filteredVMs = vms.filter(v => !filter || v.name.toLowerCase().includes(lowerFilter) || v.type.toLowerCase().includes(lowerFilter) || v.site.toLowerCase().includes(lowerFilter));
  const filteredNetworks = networks.filter(n => !filter || n.name.toLowerCase().includes(lowerFilter) || n.type.toLowerCase().includes(lowerFilter));

  const sortedVMs = [...filteredVMs].sort((a, b) => {
    let va = a[sortKey] ?? "", vb = b[sortKey] ?? "";
    if (typeof va === "number") return sortDir === "asc" ? va - vb : vb - va;
    va = String(va).toLowerCase(); vb = String(vb).toLowerCase();
    return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
  });

  const totalItems = vms.length + networks.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
      {/* Action bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderBottom: "1px solid var(--fp-border)", flexShrink: 0 }}>
        <div style={{ position: "relative", flex: 1, maxWidth: 320 }}>
          <Search size={13} style={{ position: "absolute", left: 8, top: 9, color: "var(--fp-faint)" }} />
          <input
            type="text"
            placeholder="Filter nodes..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ width: "100%", height: 30, border: "1px solid var(--fp-border)", padding: "0 8px 0 28px", fontSize: 12, color: "var(--fp-ink-body)", outline: "none", background: "var(--fp-surface)" }}
          />
        </div>
        <span style={{ fontSize: 11, color: "var(--fp-faint)", whiteSpace: "nowrap" }}>
          {totalItems} element{totalItems !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: 30, cursor: "default" }}></th>
              <th style={thStyle} onClick={() => handleSort("name")}>Name{sortIndicator("name")}</th>
              <th style={thStyle} onClick={() => handleSort("type")}>Type{sortIndicator("type")}</th>
              <th style={thStyle} onClick={() => handleSort("site")}>Site{sortIndicator("site")}</th>
              <th style={thStyle} onClick={() => handleSort("mgmtIp")}>Mgmt IP{sortIndicator("mgmtIp")}</th>
              <th style={thStyle} onClick={() => handleSort("core")}>Cores{sortIndicator("core")}</th>
              <th style={thStyle} onClick={() => handleSort("ram")}>RAM{sortIndicator("ram")}</th>
              <th style={thStyle} onClick={() => handleSort("disk")}>Disk{sortIndicator("disk")}</th>
              <th style={{ ...thStyle, width: 60, cursor: "default", textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* VMs / Switches / Facilities */}
            {sortedVMs.map(vm => (
              <React.Fragment key={`vm-${vm.id}`}>
                <tr
                  style={{ fontWeight: 600, cursor: "pointer", background: expandedIds.has(vm.id) ? "rgba(26,115,181,0.05)" : "transparent" }}
                  onClick={() => vm.children.length > 0 && toggleExpand(vm.id)}
                >
                  <td style={{ ...tdStyle, textAlign: "center", width: 30, padding: "6px 4px" }}>
                    {vm.children.length > 0 && (
                      expandedIds.has(vm.id) ? <ChevronDown size={13} color="#9BA3AE" /> : <ChevronRight size={13} color="#9BA3AE" />
                    )}
                  </td>
                  <td style={tdStyle}>
                    <span style={{ fontWeight: 600 }}>{vm.name}</span>
                  </td>
                  <td style={tdStyle}><span style={typeBadge(vm.type)}>{vm.type}</span></td>
                  <td style={tdStyle}>{vm.site}</td>
                  <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{vm.mgmtIp || "—"}</td>
                  <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{vm.core > 0 ? vm.core : "—"}</td>
                  <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{vm.ram > 0 ? vm.ram : "—"}</td>
                  <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{vm.disk > 0 ? vm.disk : "—"}</td>
                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    {vm.mgmtIp && onOpenModal && sliceState === "StableOK" && (
                      <button
                        title="Open SSH terminal"
                        onClick={(e) => { e.stopPropagation(); onOpenModal(vm); }}
                        style={{
                          border: "none",
                          background: "rgba(26,115,181,0.10)",
                          color: "var(--fp-blue)",
                          cursor: "pointer",
                          padding: "3px 6px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 3,
                          fontSize: 10,
                          fontWeight: 600,
                        }}
                      >
                        <Terminal size={12} /> SSH
                      </button>
                    )}
                  </td>
                </tr>
                {/* Child components */}
                {expandedIds.has(vm.id) && vm.children.map(child => (
                  <tr key={`child-${child.id}`} style={{ background: "rgba(26,115,181,0.025)", fontSize: 11 }}>
                    <td style={{ ...tdStyle, borderColor: "rgba(0,0,0,0.03)" }}></td>
                    <td style={{ ...tdStyle, borderColor: "rgba(0,0,0,0.03)", paddingLeft: 24 }}>
                      {child.name}
                    </td>
                    <td style={{ ...tdStyle, borderColor: "rgba(0,0,0,0.03)" }}><span style={typeBadge(child.type)}>{child.type}</span></td>
                    <td style={{ ...tdStyle, borderColor: "rgba(0,0,0,0.03)", color: "var(--fp-muted)" }}>{child.model}</td>
                    <td style={{ ...tdStyle, borderColor: "rgba(0,0,0,0.03)" }} colSpan={5}></td>
                  </tr>
                ))}
              </React.Fragment>
            ))}

            {/* Network services */}
            {filteredNetworks.length > 0 && (
              <tr>
                <td colSpan={9} style={{ ...tdStyle, background: "var(--fp-surface-alt)", borderBottom: "2px solid var(--fp-border)", padding: "5px 10px" }}>
                  <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fp-faint)" }}>
                    Network Services
                  </span>
                </td>
              </tr>
            )}
            {filteredNetworks.map(ns => (
              <tr key={`ns-${ns.id}`}>
                <td style={tdStyle}></td>
                <td style={tdStyle}><span style={{ fontWeight: 600 }}>{ns.name}</span></td>
                <td style={tdStyle}><span style={typeBadge(ns.type)}>{ns.type}</span></td>
                <td style={tdStyle}>{ns.site}</td>
                <td style={tdStyle} colSpan={5}></td>
              </tr>
            ))}

            {sortedVMs.length === 0 && filteredNetworks.length === 0 && (
              <tr>
                <td colSpan={9} style={{ ...tdStyle, textAlign: "center", padding: 24, color: "var(--fp-faint)", fontStyle: "italic" }}>
                  {filter ? "No elements match the filter." : "No elements in this slice."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
