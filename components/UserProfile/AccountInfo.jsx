import React, { useState } from "react";

const copyableFields = ["bastion_login", "uuid", "cilogon_id"];

const visibleRows = [
  { display: "Affiliation", field: "affiliation" },
  { display: "FABRIC ID", field: "fabric_id" },
  { display: "Bastion Login", field: "bastion_login" },
  { display: "UUID", field: "uuid" },
  { display: "CILogon ID", field: "cilogon_id" },
];

function CopyInline({ value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return copied ? (
    <span style={{ fontSize: 10.5, fontWeight: 500, color: "#1E7A45", flex: "0 0 auto" }}>Copied!</span>
  ) : (
    <button
      type="button"
      onClick={handleCopy}
      style={{
        background: "transparent",
        border: "1px solid #9BC4E2",
        color: "#1A73B5",
        fontSize: 10.5,
        fontWeight: 500,
        padding: "2px 8px",
        cursor: "pointer",
        flex: "0 0 auto",
      }}
    >
      Copy
    </button>
  );
}

function AccountInfo({ user }) {
  return (
    <section style={{ border: "1px solid #E2E6EA", background: "#fff" }}>
      <div style={{
        padding: "9px 14px",
        borderBottom: "1px solid #E2E6EA",
        fontSize: 11.5,
        fontWeight: 600,
        letterSpacing: ".07em",
        textTransform: "uppercase",
        color: "#1B3A5C",
      }}>
        Account identifiers
      </div>
      {visibleRows.map((row, index) => (
        <div
          key={`account-info-${index}`}
          style={{
            display: "grid",
            gridTemplateColumns: "110px minmax(0, 1fr)",
            gap: 10,
            padding: "7px 14px",
            borderBottom: "1px solid #F0F2F5",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 11, color: "#9BA3AE" }}>{row.display}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <span style={{
              flex: 1,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: "#2D3540",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}>
              {user[row.field]}
            </span>
            {copyableFields.includes(row.field) && user[row.field] && (
              <CopyInline value={user[row.field]} />
            )}
          </span>
        </div>
      ))}
    </section>
  );
}

export default AccountInfo;
