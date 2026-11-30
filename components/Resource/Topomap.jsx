import React, { useState, useEffect, useCallback } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
  Line,
  Marker,
} from "react-simple-maps";
import { useTheme } from "@/lib/theme/ThemeContext";
import { sitesNameMapping }  from "../../assets/data/sites";
import { topomap } from "../../assets/data/topomap.js";
import { default as geoData } from "../../assets/data/world-countries.json";
import { Plus, Minus, RotateCcw } from "lucide-react";

const zoomBtnStyle = {
  width: "2rem",
  height: "2rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--fp-surface)",
  border: "1px solid rgba(33,150,201,0.3)",
  borderRadius: "0.5rem",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  cursor: "pointer",
};

const tooltipStyle = {
  position: "fixed",
  pointerEvents: "none",
  background: "color-mix(in srgb, var(--fp-surface) 95%, transparent)",
  border: "1px solid rgba(33,150,201,0.3)",
  borderRadius: "0.375rem",
  padding: "6px 10px",
  fontSize: 12,
  color: "var(--fp-ink-body)",
  boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
  zIndex: 9999,
  whiteSpace: "nowrap",
};

function formatBps(bits) {
  if (bits >= 1e12) return (bits / 1e12).toFixed(1) + " Tbps";
  if (bits >= 1e9) return (bits / 1e9).toFixed(1) + " Gbps";
  if (bits >= 1e6) return (bits / 1e6).toFixed(1) + " Mbps";
  if (bits >= 1e3) return (bits / 1e3).toFixed(0) + " Kbps";
  return bits.toFixed(0) + " bps";
}

// Build the list of links that need metrics (convert display names to acronyms)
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
    result.push({ site_a: a, site_b: b, displayFrom: from, displayTo: to });
  }
  return result;
}

function getMetricsKey(from, to) {
  const a = sitesNameMapping.shortNameToAcronym[from];
  const b = sitesNameMapping.shortNameToAcronym[to];
  if (!a || !b) return null;
  return `${a}-${b}`;
}

const Topomap = props => {
  const [position, setPosition] = useState({ coordinates: [-95, 36], zoom: 2.5 });
  const isDark = useTheme().resolvedTheme === "dark";
  // SVG attributes cannot read CSS variables, so pick the map palette here.
  const landFill = isDark ? "#24496A" : "#D6E8F4";
  const landStroke = isDark ? "#16202C" : "#FFFFFF";
  const haloFill = isDark ? "#16202C" : "white";
  const [selectedNode, setSelectedNode] = useState("StarLight");
  const [hoveredLink, setHoveredLink] = useState(null); // { from, to, x, y }

  const linkMetrics = props.linkMetrics || {};

  function handleZoomIn() {
    if (position.zoom >= 8) return;
    setPosition(pos => ({ ...pos, zoom: pos.zoom * 1.6 }));
  }

  function handleZoomOut() {
    if (position.zoom <= 1) return;
    setPosition(pos => ({ ...pos, zoom: pos.zoom / 1.6 }));
  }

  function handleMoveEnd(pos) {
    setPosition(pos);
  }

  function handleNodeHover(name) {
    setSelectedNode(name);
    props.onNodeChange(name);
  }

  const handleLinkHover = useCallback((from, to, e) => {
    setHoveredLink({ from, to, x: e.clientX, y: e.clientY });
  }, []);

  const handleLinkLeave = useCallback(() => {
    setHoveredLink(null);
  }, []);

  function getNodeColor(name, type) {
    const statusColor = props.siteColorMapping[sitesNameMapping.shortNameToAcronym[name]];
    if (!statusColor) return "#838385";
    if (statusColor === "#838385" || statusColor === "#e94948" || statusColor === "#ff8542") return statusColor;
    if (type === "us_core") return "#2196C9";
    return "#5BC4E5";
  }

  function renderLink(from, to, defaultStroke, defaultWidth, defaultOpacity, keyPrefix) {
    return (
      <g key={`${keyPrefix}-${from}-to-${to}`}>
        <Line
          from={topomap.coordinates[from]}
          to={topomap.coordinates[to]}
          stroke={defaultStroke}
          strokeWidth={defaultWidth}
          strokeLinecap="round"
          strokeOpacity={defaultOpacity}
        />
        {/* Invisible wider hit area for hover */}
        <Line
          from={topomap.coordinates[from]}
          to={topomap.coordinates[to]}
          stroke="transparent"
          strokeWidth={Math.max(defaultWidth * 4, 4)}
          strokeLinecap="round"
          style={{ cursor: "pointer" }}
          onMouseEnter={(e) => handleLinkHover(from, to, e.nativeEvent || e)}
          onMouseMove={(e) => handleLinkHover(from, to, e.nativeEvent || e)}
          onMouseLeave={handleLinkLeave}
        />
      </g>
    );
  }

  // Tooltip content for hovered link
  const tooltipContent = hoveredLink ? (() => {
    const metricsKey = getMetricsKey(hoveredLink.from, hoveredLink.to);
    const m = metricsKey ? linkMetrics[metricsKey] : null;
    return (
      <div style={{ ...tooltipStyle, left: hoveredLink.x + 12, top: hoveredLink.y - 40 }}>
        <strong>{hoveredLink.from} — {hoveredLink.to}</strong>
        {m ? (
          <>
            <br />In: {formatBps(m.inBps)}
            <br />Out: {formatBps(m.outBps)}
          </>
        ) : (
          <><br />No traffic data</>
        )}
      </div>
    );
  })() : null;

  return (
    <div style={{ position: "relative", borderRadius: "0.75rem", border: "1px solid rgba(33,150,201,0.3)", overflow: "hidden", background: "var(--fp-blue-tint-fill)" }}>
      <ComposableMap
        projection="geoEqualEarth"
        width={800}
        height={props.mapHeight || 360}
        projectionConfig={{ scale: 300, center: [-55, 15] }}
        style={{ width: "100%", height: "auto" }}
      >
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates}
          minZoom={1}
          maxZoom={8}
          onMoveEnd={handleMoveEnd}
        >
          <Geographies geography={geoData} fill={landFill} stroke={landStroke} strokeWidth={0.4}>
            {({ geographies }) =>
              geographies.map(geo => <Geography key={geo.rsmKey} geography={geo} />)
            }
          </Geographies>

          {topomap.lines.map(({ from, to }) =>
            renderLink(from, to, "#8ac9ef", 0.8, 0.7, "line")
          )}

          {topomap.usa_lines_super.map(({ from, to }) =>
            renderLink(from, to, "#F5C518", 2, 1, "super")
          )}

          {topomap.international_lines.map(({ from, to }) =>
            renderLink(from, to, "#8ac9ef", 0.8, 0.7, "intl")
          )}

          {topomap.nodes.map(({ name, markerOffset, type }) => {
            const isSelected = name === selectedNode;
            const r = type === "edge" ? 1.8 : 3.2;
            const color = getNodeColor(name, type);
            return (
              <Marker
                key={name}
                coordinates={topomap.coordinates[name]}
                onMouseEnter={() => handleNodeHover(name)}
                onClick={() => handleNodeHover(name)}
              >
                {isSelected && (
                <>
                  <circle r={r * 1.6} fill={haloFill} />
                  <circle r={r * 1.6} fill="none" stroke={color} strokeWidth={0.2} />
                </>
              )}
                <circle r={r * 2.2} fill={color} fillOpacity={isSelected ? 0 : 0.15} />
                <circle r={isSelected ? r * 1.1 : r} fill={color} style={{ cursor: "pointer" }} />
                <text
                  textAnchor="middle"
                  y={markerOffset}
                  style={{
                    fill: "var(--fp-ink-body)",
                    fontSize: type === "edge" ? "0.28rem" : "0.32rem",
                    fontWeight: (isSelected || type === "us_core") ? 700 : 400,
                    fontFamily: "sans-serif",
                    pointerEvents: "none",
                  }}
                >
                  {name}
                </text>
              </Marker>
            );
          })}
        </ZoomableGroup>
      </ComposableMap>

      {/* Link tooltip (positioned fixed relative to viewport) */}
      {tooltipContent}

      {/* Zoom controls */}
      <div style={{ position: "absolute", bottom: "1rem", right: "1rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        <button onClick={handleZoomIn} style={zoomBtnStyle}>
          <Plus size={16} color="currentColor" />
        </button>
        <button onClick={handleZoomOut} style={zoomBtnStyle}>
          <Minus size={16} color="currentColor" />
        </button>
        <button onClick={() => setPosition({ coordinates: [-95, 36], zoom: 2.5 })} style={zoomBtnStyle} title="Reset view">
          <RotateCcw size={14} color="currentColor" />
        </button>
      </div>

      {/* Legend */}
      <div style={{ position: "absolute", bottom: "1rem", left: "1rem", display: "flex", flexDirection: "column", gap: "0.375rem", background: "color-mix(in srgb, var(--fp-surface) 85%, transparent)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)", borderRadius: "0.5rem", padding: "0.5rem 0.75rem", border: "1px solid rgba(33,150,201,0.3)", fontSize: "0.72rem", color: "var(--fp-ink-body)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ display: "inline-block", width: "1.5rem", height: "2px", background: "#F5C518" }} />
          <span>Super Core</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ display: "inline-block", width: "1.5rem", height: "2px", background: "#8ac9ef", opacity: 0.7 }} />
          <span>L1/L2 Links</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ display: "inline-block", width: "0.5rem", height: "0.5rem", borderRadius: "50%", background: "#2196C9" }} />
          <span>Core site</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ display: "inline-block", width: "0.5rem", height: "0.5rem", borderRadius: "50%", background: "#5BC4E5" }} />
          <span>Edge site</span>
        </div>
      </div>
    </div>
  );
}

export default Topomap;
