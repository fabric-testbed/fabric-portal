import React, { useState } from 'react';
import { default as portalData } from "../../services/portalData.json";

const identityOptions = ["google_scholar", "orcid", "other"];

const identityLabels = {
  google_scholar: "Google Scholar",
  orcid: "ORCID",
  other: "Other",
};

function getRegexForType(type) {
  switch (type) {
    case "google_scholar": return /^[a-zA-Z0-9_-]{8,16}$/;
    case "orcid": return /^(\d{4}-){3}\d{3}[\dX]$/;
    case "other": return /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z]{2,})(\/[^\s]*)?$/;
    default: return /.*/;
  }
}

function getIdentityUrl(id) {
  if (id.type === "google_scholar") return `https://scholar.google.com/citations?user=${id.identity}`;
  if (id.type === "orcid") return `https://orcid.org/${id.identity}`;
  return id.identity;
}

function getIdentityLabel(id) {
  const label = identityLabels[id.type] || id.type;
  return `${label} [ID: ${id.identity}]`;
}

function getAlertMessage(type) {
  if (type === "google_scholar") {
    return "Please check your input. A Google Scholar ID consists of a string of alphanumeric characters, typically 12 characters long.";
  } else if (type === "orcid") {
    return "Please check your input. ORCID IDs consist of 16 digits grouped into four blocks separated by hyphens.";
  } else {
    return "Please input a valid website URL.";
  }
}

function OtherIdentity({ other_identities, onIdentityUpdate, editMode }) {
  const [type, setType] = useState("");
  const [identity, setIdentity] = useState("");
  const [isValid, setIsValid] = useState(true);

  const handleTypeChange = (e) => {
    const newType = e.target.value;
    setType(newType);
    if (identity !== "") {
      setIsValid(getRegexForType(newType).test(identity));
    }
  };

  const handleIdentityChange = (e) => {
    const newIdentity = e.target.value;
    setIdentity(newIdentity);
    setIsValid(getRegexForType(type).test(newIdentity));
  };

  const handleIdentityAdd = () => {
    onIdentityUpdate("add", { type, identity });
    setType("");
    setIdentity("");
  };

  const inputStyle = { width: "100%", height: 30, border: "1px solid var(--fp-border)", background: "var(--fp-surface)", fontSize: 12, color: "var(--fp-ink-body)", padding: "0 9px", outline: "none" };
  const selectStyle = { width: "100%", height: 30, border: "1px solid var(--fp-border)", background: "var(--fp-surface)", fontSize: 12, color: "var(--fp-ink-body)", padding: "0 7px" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
      {editMode && (
        <>
          <div style={{ display: "flex", gap: 7, alignItems: "flex-end" }}>
            <label style={{ flex: "0 0 140px" }}>
              <span style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--fp-muted)", marginBottom: 5 }}>Type</span>
              <select value={type} onChange={handleTypeChange} style={selectStyle}>
                <option value="">Choose…</option>
                {identityOptions.map((t) => (
                  <option key={t} value={t}>{identityLabels[t] || t}</option>
                ))}
              </select>
            </label>
            <label style={{ flex: "1 1 0", minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--fp-muted)", marginBottom: 5 }}>Identity</span>
              <input
                type="text"
                value={identity}
                onChange={handleIdentityChange}
                placeholder="ID"
                style={inputStyle}
              />
            </label>
            <label style={{ flex: "0 0 auto" }}>
              <span style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--fp-muted)", marginBottom: 5, visibility: "hidden" }}>&nbsp;</span>
              <button
                type="button"
                onClick={handleIdentityAdd}
                disabled={!type || !identity || !isValid}
                style={{
                  height: 30, padding: "0 10px",
                  background: "transparent",
                  border: "1px solid var(--fp-blue-tint-border)",
                  color: "var(--fp-blue)",
                  fontSize: 12, fontWeight: 600,
                  cursor: (!type || !identity || !isValid) ? "not-allowed" : "pointer",
                  opacity: (!type || !identity || !isValid) ? 0.5 : 1,
                }}
              >
                Add
              </button>
            </label>
          </div>
          {!isValid && identity && (
            <div style={{ fontSize: 11, color: "#D9534F" }}>{getAlertMessage(type)}</div>
          )}
        </>
      )}
      {other_identities.length === 0 && !editMode && (
        <div style={{ fontSize: 12, color: "var(--fp-faint)" }}>No other identities added.</div>
      )}
      {other_identities.map((id, index) => (
        <div
          key={`identity-${index}`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            border: "1px solid var(--fp-border)",
            padding: "6px 9px",
          }}
        >
          <a
            href={getIdentityUrl(id)}
            target="_blank"
            rel="noreferrer"
            style={{
              flex: 1,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11.5,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {getIdentityLabel(id)}
          </a>
          {editMode && (
            <button
              type="button"
              onClick={() => onIdentityUpdate("remove", id)}
              style={{
                width: 22,
                height: 22,
                background: "transparent",
                border: "1px solid var(--fp-blue-tint-border)",
                color: "var(--fp-blue)",
                fontSize: 12,
                cursor: "pointer",
                flex: "0 0 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ×
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default OtherIdentity;
