import React, { useState } from 'react';
import ServiceTypeTable from './ServiceTypeTable';
import validator from "@/lib/slices/sliceValidator";
import { default as portalData } from "../../services/portalData.json";
import { HelpCircle, X } from "lucide-react";

const intro = {
  "L2Bridge": {
    "numberOfInterfaces": "Any",
    "numberOfSites": 1,
    "description": "Broadcast service in a single site.",
  },
  "L2PTP": {
    "numberOfInterfaces": 2,
    "numberOfSites": 2,
    "description": "Port-to-Port service between exactly 2 sites.",
  },
  "L2STS": {
    "numberOfInterfaces": "Any",
    "numberOfSites": 2,
    "description": "Site-to-Site service between exactly 2 sites",
  },
  "FABNetv4": {
    "numberOfInterfaces": "Any",
    "numberOfSites": "Any",
    "description": "All interfaces in a given site are part of the same broadcast domain and a single /24 per site using the same gateway. Traffic across sites is routed by FABRIC dataplane.",
  },
  "FABNetv6": {
    "numberOfInterfaces": "Any",
    "numberOfSites": "Any",
    "description": "All interfaces in a given site are part of the same broadcast domain and a single /64 per site using the same gateway. Traffic across sites is routed by FABRIC dataplane. This service also provides the ability to peer with public IPv6 networks.",
  }
};

const labelStyle = {
  fontSize: 12,
  fontWeight: 500,
  color: "var(--fp-ink)",
  marginBottom: 2,
  display: "flex",
  alignItems: "center",
  gap: 4,
};

const inputStyle = {
  width: "100%",
  height: 32,
  border: "1px solid var(--fp-border)",
  padding: "0 8px",
  fontSize: 12,
  color: "var(--fp-ink-body)",
  outline: "none",
  background: "var(--fp-surface)",
};

const selectStyle = { ...inputStyle, cursor: "pointer" };

const alertStyle = {
  fontSize: 12,
  color: "var(--fp-status-warning-fg)",
  background: "var(--fp-gold-tint-fill)",
  border: "1px solid var(--fp-gold-tint-border)",
  padding: "6px 10px",
  marginBottom: 6,
};

export default function SideLinks({ onLinkAdd, onCPRemove, selectedCPs, nodes }) {
  const [linkType, setLinkType] = useState("");
  const [linkName, setLinkName] = useState("");

  const handleAddLink = () => {
    onLinkAdd(linkType, linkName);
    setLinkType("");
    setLinkName("");
  }

  const validationResult = validator.validateNetworkService(linkType, selectedCPs, linkName, nodes);

  return (
    <div>
      {/* Service type guide table */}
      {linkType !== "" && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: "var(--fp-muted)", marginBottom: 6 }}>
            Guide for <strong style={{ color: "var(--fp-ink)" }}>{linkType}</strong> type Network Service
          </div>
          <ServiceTypeTable service={intro[linkType]} />
        </div>
      )}

      {/* Service Type + Name */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
        <div>
          <label style={labelStyle}>
            Service Type
            <span title={portalData.helperText.networkServiceDescription}>
              <HelpCircle size={13} color="#9BA3AE" />
            </span>
          </label>
          <select style={selectStyle} value={linkType} onChange={(e) => setLinkType(e.target.value)}>
            <option value="">Choose...</option>
            <option value="L2Bridge">L2Bridge</option>
            <option value="L2PTP">L2PTP</option>
            <option value="L2STS">L2STS</option>
            <option value="FABNetv4">FABNetv4</option>
            <option value="FABNetv6">FABNetv6</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Service Name</label>
          <input
            type="text"
            style={inputStyle}
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
            placeholder="at least 2 characters..."
          />
        </div>
      </div>

      {/* Connection points hint */}
      {selectedCPs.length === 0 && (
        <div style={alertStyle}>
          Click connection points (shown as grey squares) on the topology canvas, then click <strong>Select</strong> button from the canvas top to add service ports.
        </div>
      )}

      {/* Selected connection points */}
      {selectedCPs.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
          {selectedCPs.map(cp => (
            <span
              key={`selectedCP${cp.id}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: "var(--fp-blue-tint-fill)",
                border: "1px solid var(--fp-blue-tint-border)",
                padding: "4px 8px",
                fontSize: 11.5,
                color: "var(--fp-ink)",
              }}
            >
              {cp.properties.name}
              <X
                size={12}
                style={{ cursor: "pointer", color: "var(--fp-faint)" }}
                onClick={() => onCPRemove(cp.id)}
              />
            </span>
          ))}
        </div>
      )}

      {/* Validation error */}
      {!validationResult.isValid && selectedCPs.length !== 0 && (
        <div style={alertStyle}>{validationResult.message}</div>
      )}

      {/* Add Service button */}
      <button
        type="button"
        disabled={!validationResult.isValid}
        onClick={() => handleAddLink()}
        style={{
          border: "1px solid #1E7A45",
          color: "#fff",
          background: "#1E7A45",
          fontSize: 12,
          fontWeight: 600,
          padding: "0 14px",
          height: 32,
          cursor: validationResult.isValid ? "pointer" : "not-allowed",
          opacity: validationResult.isValid ? 1 : 0.5,
        }}
      >
        Add Service
      </button>
    </div>
  )
}
