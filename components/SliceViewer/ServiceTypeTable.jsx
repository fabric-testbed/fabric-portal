const thStyle = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "var(--fp-faint)",
  padding: "7px 10px",
  background: "var(--fp-surface-alt)",
  borderBottom: "1px solid var(--fp-border)",
  whiteSpace: "nowrap",
  textAlign: "left",
};

const tdStyle = {
  fontSize: 12,
  color: "var(--fp-ink-body)",
  padding: "7px 10px",
  borderBottom: "1px solid var(--fp-border-soft)",
};

const ServiceTypeTable = props => {
  return (
    <div style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>Interfaces</th>
            <th style={thStyle}>Sites</th>
            <th style={thStyle}>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={tdStyle}>{props.service.numberOfInterfaces}</td>
            <td style={tdStyle}>{props.service.numberOfSites}</td>
            <td style={{ ...tdStyle, maxWidth: 240 }}>{props.service.description}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default ServiceTypeTable;
