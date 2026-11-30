import React from "react";

const sectionHeaderStyle = {
  padding: "9px 14px",
  borderBottom: "1px solid var(--fp-border)",
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
};

export default function AUP() {
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "14px 18px 40px" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--fp-ink)", margin: "0 0 16px" }}>
        Acceptable Use Policy
      </h1>
      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
        <div style={sectionHeaderStyle}>FABRIC AUP</div>
        <div style={{ padding: "0 14px 14px" }}>
          <iframe
            title="FABRIC Acceptable Use Policy"
            src="https://docs.google.com/document/d/e/2PACX-1vS2QXcWlyR_d5P3dm_UaujkxpmIgGUWG1KSGaUt7s1PP8Jw62rQmxzcVUNlZ1z8n4H8bfNGpYlh6vVl/pub?embedded=true"
            style={{ width: "100%", height: "80vh", border: "none", marginTop: 12 }}
          />
        </div>
      </section>
    </div>
  );
}
