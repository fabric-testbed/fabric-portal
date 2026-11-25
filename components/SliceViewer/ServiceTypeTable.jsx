const thStyle = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "#9BA3AE",
  padding: "7px 10px",
  background: "#F7F9FB",
  borderBottom: "1px solid #E2E6EA",
  whiteSpace: "nowrap",
  textAlign: "left",
};

const tdStyle = {
  fontSize: 12,
  color: "#2D3540",
  padding: "7px 10px",
  borderBottom: "1px solid #F0F2F5",
};

const ServiceTypeTable = props => {
  return (
    <div style={{ border: "1px solid #E2E6EA", background: "#fff", overflowX: "auto" }}>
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
