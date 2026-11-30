import React, { useState } from "react";
import Link from "next/link";
import { getSessionItem } from "../../utils/sessionCookies";
import KeyCards from "./KeyCards";
import GenerateKey from "./GenerateKey";
import UploadKey from "./UploadKey";
import CopyButton from "../common/CopyButton";
import { default as portalData } from "../../services/portalData.json";
import { LogIn, AlertTriangle } from "lucide-react";

const KeyTabs = ({ sliverKeys, bastionKeys, disableKeyDelete, styleProp, parent }) => {
  const initial = getSessionItem("sshKeyType") === "Bastion" ? "bastion" : "sliver";
  const [activeKind, setActiveKind] = useState(initial);

  const kinds = [
    { id: "sliver", label: "Sliver", count: sliverKeys ? sliverKeys.length : 0 },
    { id: "bastion", label: "Bastion", count: bastionKeys ? bastionKeys.length : 0 },
  ];

  const activeKeys = activeKind === "sliver" ? sliverKeys : bastionKeys;
  const kindLabel = activeKind === "sliver" ? "sliver" : "bastion";
  const typeLabel = activeKind === "sliver" ? "Sliver" : "Bastion";
  const keyLimit = portalData.keyLimit;
  const bastionLogin = getSessionItem("bastionLogin");

  const tabStyle = (isActive) => ({
    display: "flex",
    alignItems: "center",
    gap: 7,
    background: isActive ? "var(--fp-surface)" : "transparent",
    border: "1px solid " + (isActive ? "var(--fp-border)" : "transparent"),
    borderBottom: isActive ? "1px solid var(--fp-surface)" : "1px solid transparent",
    marginBottom: -1,
    color: isActive ? "var(--fp-ink)" : "var(--fp-muted)",
    fontSize: 12.5,
    fontWeight: isActive ? 600 : 400,
    padding: "7px 14px",
    cursor: "pointer",
  });

  const badgeStyle = (isActive) => ({
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 10,
    color: "#fff",
    background: isActive ? "#1A73B5" : "#9BA3AE",
    padding: "1px 5px",
  });

  return (
    <div className={styleProp} style={{ padding: parent === "Keys" ? "14px 18px 26px" : undefined }}>
      {/* Page title */}
      {parent === "Keys" && (
        <h1 style={{ margin: "0 0 12px", fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>SSH Keys</h1>
      )}
      {parent === "UserProfile" && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>SSH Keys</h1>
          <Link
            href="/experiments/ssh-keys"
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
              fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
              textDecoration: "none", whiteSpace: "nowrap",
            }}
          >
            <LogIn size={14} />
            Manage SSH Keys
          </Link>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {/* Combined info banner: guide + bastion login */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 10,
          border: "1px solid var(--fp-blue-tint-border)",
          background: "var(--fp-blue-tint-fill)",
          padding: "10px 14px",
          fontSize: 12,
          color: "var(--fp-ink)",
        }}>
          <span>
            Please consult{" "}
            <a href={portalData.learnArticles.guideToLoginToFabricVMs} target="_blank" rel="noreferrer">
              this guide
            </a>{" "}
            to login to your VMs via bastion hosts.
          </span>
          <div style={{ flex: 1 }} />
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontWeight: 600 }}>Bastion login:</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5 }}>{bastionLogin}</span>
            <CopyButton
              id={bastionLogin}
              showCopiedValue={false}
            />
          </span>
        </div>

        {/* Tab pills */}
        <div style={{ display: "flex", gap: 2, borderBottom: "1px solid var(--fp-border)" }}>
          {kinds.map((k) => (
            <button
              key={k.id}
              onClick={() => setActiveKind(k.id)}
              style={tabStyle(activeKind === k.id)}
            >
              <span>{k.label}</span>
              <span style={badgeStyle(activeKind === k.id)}>{k.count}</span>
            </button>
          ))}
        </div>

        {/* Key note */}
        {activeKind === "sliver" && (
          <div style={{
            border: "1px solid var(--fp-blue-tint-border)",
            background: "var(--fp-blue-tint-fill)",
            padding: "9px 12px",
            fontSize: 11.5,
            color: "var(--fp-ink)",
            lineHeight: 1.5,
          }}>
            Currently the sliver keys here are only used when you build a slice via the Portal. JupyterHub uses locally-generated sliver keys.
          </div>
        )}

        {/* Section header */}
        <div style={{ display: "flex", alignItems: "baseline", gap: 9, marginTop: 2 }}>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--fp-ink)" }}>
            Your {kindLabel} keys
          </span>
          <span style={{ fontSize: 11.5, color: "var(--fp-faint)" }}>
            {activeKeys.length} registered
          </span>
        </div>

        {/* Key cards */}
        {activeKeys.length > 0 && (
          <KeyCards keys={activeKeys} disableKeyDelete={disableKeyDelete} />
        )}
        {activeKeys.length === 0 && (
          <div style={{
            border: "1px solid var(--fp-border)",
            background: "var(--fp-surface)",
            padding: "22px 14px",
            textAlign: "center",
            fontSize: 12,
            color: "var(--fp-faint)",
          }}>
            No {kindLabel} keys yet — generate or upload one below.
          </div>
        )}

        {/* Key limit warning */}
        {parent === "Keys" && activeKeys.length > keyLimit && (
          <div style={{
            border: "1px solid var(--fp-gold-tint-border)",
            background: "var(--fp-gold-tint-fill)",
            padding: "9px 12px",
            fontSize: 12,
            color: "var(--fp-status-warning-fg)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}>
            <AlertTriangle size={14} />
            You have reached the limit of {keyLimit} {kindLabel} keys.
          </div>
        )}

        {/* Add key section */}
        {parent === "Keys" && activeKeys.length <= keyLimit && (
          <section style={{ border: "1px solid var(--fp-border-strong)", background: "var(--fp-surface-alt)", marginTop: 6 }}>
            <div style={{
              display: "flex",
              alignItems: "baseline",
              gap: 9,
              padding: "10px 14px",
              borderBottom: "1px solid var(--fp-border)",
              background: "var(--fp-surface)",
            }}>
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--fp-ink)" }}>
                Add a {kindLabel} key
              </span>
              <span style={{ fontSize: 11.5, color: "var(--fp-faint)" }}>
                generate a new pair, or register a key you already have
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", alignItems: "start" }}>
              <div style={{ padding: "13px 16px", boxShadow: "1px 0 0 var(--fp-border)" }}>
                <GenerateKey type={typeLabel} />
              </div>
              <div style={{ padding: "13px 16px" }}>
                <UploadKey type={typeLabel} />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default KeyTabs;
