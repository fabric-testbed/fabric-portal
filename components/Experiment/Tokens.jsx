import React from "react";
import { default as portalData } from "../../services/portalData.json";
import { LogIn } from "lucide-react";
import { CREDENTIAL_MANAGER_APP_URL } from "@/lib/api/config";

function Tokens() {
  return (
    <div>
      <h1 style={{ margin: "0 0 12px", fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>Manage Token</h1>
      <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "10px 14px", fontSize: 12, color: "var(--fp-ink)", marginBottom: 12 }}>
        Please consult{" "}
        <a href={portalData.learnArticles.guideToUseTokens} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>
          this guide
        </a>{" "}
        for obtaining and using FABRIC API tokens.
      </div>
      <a
        href={CREDENTIAL_MANAGER_APP_URL}
        target="_blank"
        rel="noreferrer"
        style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
          fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
          textDecoration: "none",
        }}
      >
        <LogIn size={14} />
        Open FABRIC Credential Manager
      </a>
    </div>
  );
}

export default Tokens;
