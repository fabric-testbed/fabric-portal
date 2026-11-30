import React from "react";

const COMPONENT_TYPES = ["GPU", "NVME", "SmartNIC", "SharedNIC", "FPGA", "Switch"];

function barColor(used, total) {
  if (total === 0) return "var(--fp-status-neutral-bg)";
  const pct = Math.round((used / total) * 100);
  if (pct > 90) return "#D9534F";
  if (pct > 70) return "#F5C518";
  if (pct > 30) return "#2196C9";
  return "#2E9E5B"; // green: plenty available
}

function OverlayBar({ free, total }) {
  const used = total - free;
  const pct = total > 0 ? Math.round((used / total) * 100) : 0;
  const barWidth = pct === 0 ? 100 : pct;
  const fillColor = pct === 0 ? "var(--fp-status-success-bg)" : barColor(used, total);
  return (
    <span className="sd-overlay-bar">
      <span className="sd-overlay-bar-fill" style={{ width: `${barWidth}%`, background: fillColor }} />
      <span className="sd-overlay-bar-label font-mono">{used}/{total}</span>
    </span>
  );
}

const SiteDetailTable = ({ data, status }) => {
  const hasComponents = COMPONENT_TYPES.some(t => data[t] && data[t].length > 0);

  return (
    <div className="sd-resource-section">
      {/* Core / Disk / RAM table */}
      <div className="sd-top-table">
        <div className="sd-top-header">
          <span>Resources</span>
          <span>Core</span>
          <span>Disk (GB)</span>
          <span>RAM (GB)</span>
        </div>
        <div className="sd-top-row">
          <span className="sd-top-row-label">Used / Total</span>
          <span><OverlayBar free={data.freeCore || 0} total={data.totalCore || 0} /></span>
          <span><OverlayBar free={data.freeDisk || 0} total={data.totalDisk || 0} /></span>
          <span><OverlayBar free={data.freeRAM || 0} total={data.totalRAM || 0} /></span>
        </div>
      </div>

      {/* Component table */}
      {hasComponents && (
        <div className="sd-comp-table">
          {/* Two-row header */}
          <div className="sd-comp-header-top">
            <span>Component</span>
            <span className="sd-comp-avail-span">Availability</span>
            <span>Used / Total</span>
          </div>
          <div className="sd-comp-header-sub">
            <span />
            <span>Model</span>
            <span>Total Units</span>
            <span>Allocated Units</span>
            <span />
          </div>

          {/* Component rows */}
          {COMPONENT_TYPES.map(type => {
            const models = data[type] || [];
            if (models.length === 0) return null;
            const free = data[`free${type}`] || 0;
            const total = data[`total${type}`] || 0;

            return (
              <div key={type} className="sd-comp-row">
                <span className="sd-comp-type">{type}</span>
                <span className="sd-comp-models">
                  {models.map((m, i) => (
                    <span key={i} className={`sd-comp-model-cell font-mono${i < models.length - 1 ? " sd-comp-model-border" : ""}`}>{m.model}</span>
                  ))}
                </span>
                <span className="sd-comp-models">
                  {models.map((m, i) => (
                    <span key={i} className={`sd-comp-model-cell font-mono${i < models.length - 1 ? " sd-comp-model-border" : ""}`}>{m.unit}</span>
                  ))}
                </span>
                <span className="sd-comp-models">
                  {models.map((m, i) => (
                    <span key={i} className={`sd-comp-model-cell font-mono${i < models.length - 1 ? " sd-comp-model-border" : ""}`}>{m.allocatedUnit}</span>
                  ))}
                </span>
                <span className="sd-comp-bar-cell">
                  <OverlayBar free={free} total={total} />
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SiteDetailTable;
