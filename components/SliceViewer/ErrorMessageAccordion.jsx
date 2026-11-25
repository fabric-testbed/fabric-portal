const thStyle = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "#9BA3AE",
  background: "#F7F9FB",
  padding: "7px 10px",
  borderBottom: "2px solid #E2E6EA",
  textAlign: "left",
};

const tdStyle = {
  fontSize: 12,
  color: "#2D3540",
  padding: "7px 10px",
  borderBottom: "1px solid #F0F2F5",
  verticalAlign: "top",
};

const ErrorMessageAccordion = ({ state, errors }) => {
  return (
    <div style={{ fontSize: 12, color: "#8A6D00", background: "#FDF6DC", border: "1px solid #F0D67A", padding: "10px 12px", marginBottom: 10 }}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>
        This slice is in <strong>{state}</strong> state due to the following errors.
      </div>
      <div style={{ border: "1px solid #E2E6EA", background: "#fff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: "30%" }}>Node</th>
              <th style={thStyle}>Error Details</th>
            </tr>
          </thead>
          <tbody>
            {errors.map((error, i) => (
              <tr key={i}>
                <td style={{ ...tdStyle, fontWeight: 500 }}>{error.node_name}</td>
                <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{error.error_message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ErrorMessageAccordion;
