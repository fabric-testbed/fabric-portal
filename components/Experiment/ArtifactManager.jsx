import React from "react";
import { default as portalData } from "../../services/portalData.json";
import ArtifactListPage from "../Artifacts/ArtifactListPage.jsx";
import { LogIn } from "lucide-react";
import { ARTIFACT_MANAGER_APP_URL } from "@/lib/api/config";

function ArtifactManager() {
  return (
    <div style={{ padding: "14px 18px 26px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14, marginBottom: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>Artifact Manager</h1>
          <p style={{ margin: "3px 0 0", fontSize: 11.5, color: "var(--fp-faint)" }}>Share and reproduce FABRIC research artifacts</p>
        </div>
        <div style={{ flex: 1 }} />
        <a
          href={ARTIFACT_MANAGER_APP_URL}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            background: "transparent",
            border: "1px solid var(--fp-blue)",
            color: "var(--fp-blue)",
            fontSize: 12,
            fontWeight: 600,
            padding: "0 12px",
            height: 30,
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          <LogIn size={14} />
          Open Artifact Manager
        </a>
      </div>

      {/* Info banner */}
      <div style={{
        border: "1px solid var(--fp-blue-tint-border)",
        background: "var(--fp-blue-tint-fill)",
        padding: "11px 14px",
        marginBottom: 12,
        fontSize: 12,
        color: "var(--fp-ink)",
        lineHeight: 1.55,
      }}>
        Artifact Manager is a platform for sharing and reproducing FABRIC research artifacts.
        It also provides a REST API for use by various clients.
        An artifact consists of one or more files organized into a single directory in TGZ format (.tgz or .tar.gz).
        Please consult{" "}
        <a href={portalData.learnArticles.guideToUseArtifactManager} target="_blank" rel="noreferrer">
          this guide
        </a>{" "}
        for FABRIC Artifact Manager.
      </div>

      <ArtifactListPage parent={"Experiments"} />
    </div>
  );
}

export default ArtifactManager;
