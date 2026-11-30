const thStyle = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "var(--fp-faint)",
  padding: "4px 8px",
  background: "var(--fp-surface-alt)",
  borderBottom: "1px solid var(--fp-border)",
  whiteSpace: "nowrap",
  textAlign: "left",
};

const tdStyle = {
  fontSize: 12,
  color: "var(--fp-ink-body)",
  padding: "4px 8px",
  borderBottom: "1px solid var(--fp-border-soft)",
  fontFamily: "'JetBrains Mono', monospace",
};

const SiteResourceTable = props => {
  return (
    <div style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>Cores</th>
            <th style={thStyle}>RAM (GB)</th>
            <th style={thStyle}>Disk (GB)</th>
            <th style={thStyle}>GPU</th>
            <th style={thStyle}>SmartNIC</th>
            <th style={thStyle}>SharedNIC</th>
            <th style={thStyle}>NVME</th>
            <th style={thStyle}>FPGA</th>
            <th style={thStyle}>Switch</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={tdStyle}>{props.site.freeCore}</td>
            <td style={tdStyle}>{props.site.freeRAM}</td>
            <td style={tdStyle}>{props.site.freeDisk}</td>
            <td style={tdStyle}>{props.site.freeGPU}</td>
            <td style={tdStyle}>{props.site.freeSmartNIC}</td>
            <td style={tdStyle}>{props.site.freeSharedNIC}</td>
            <td style={tdStyle}>{props.site.freeNVME}</td>
            <td style={tdStyle}>{props.site.freeFPGA}</td>
            <td style={tdStyle}>{props.site.freeSwitch}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default SiteResourceTable;
