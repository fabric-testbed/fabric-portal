import React from "react";
import { default as portalData } from "../../services/portalData.json";
import { LogIn } from "lucide-react";
import { CREDENTIAL_MANAGER_APP_URL } from "@/lib/api/config";

function Tokens() {
  return (
    <div>
      <h1 style={{ margin: "0 0 12px", fontSize: 19, fontWeight: 600, color: "#1B3A5C" }}>Manage Token</h1>
      <div style={{ border: "1px solid #CFE4F5", background: "#EAF4FB", padding: "10px 14px", fontSize: 12, color: "#1B3A5C", marginBottom: 12 }}>
        Please consult{" "}
        <a href={portalData.learnArticles.guideToUseTokens} target="_blank" rel="noreferrer" style={{ color: "#1A73B5" }}>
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
          border: "1px solid #1A73B5", color: "#1A73B5", background: "#fff",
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
