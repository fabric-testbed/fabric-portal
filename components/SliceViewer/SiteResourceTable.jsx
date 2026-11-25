const thStyle = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "#9BA3AE",
  padding: "4px 8px",
  background: "#F7F9FB",
  borderBottom: "1px solid #E2E6EA",
  whiteSpace: "nowrap",
  textAlign: "left",
};

const tdStyle = {
  fontSize: 12,
  color: "#2D3540",
  padding: "4px 8px",
  borderBottom: "1px solid #F0F2F5",
  fontFamily: "'JetBrains Mono', monospace",
};

const SiteResourceTable = props => {
  return (
    <div style={{ border: "1px solid #E2E6EA", background: "#fff", overflowX: "auto" }}>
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
