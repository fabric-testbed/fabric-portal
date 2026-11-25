import React from "react";
import GlobalRoles from "./GlobalRoles";
import ProjectRoles from "./ProjectRoles";
import { default as portalData } from "../../services/portalData.json";
import { RefreshCw } from "lucide-react";

function MyRoles({ user, onRoleRefresh }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 10,
        border: "1px solid #CFE4F5",
        background: "#EAF4FB",
        padding: "10px 14px",
        fontSize: 12,
        color: "#1B3A5C",
      }}>
        <span>
          Please consult{" "}
          <a href={portalData.learnArticles.guideToProjectPermissions} target="_blank" rel="noreferrer">
            this guide
          </a>{" "}
          for FABRIC user roles information.
        </span>
        <div style={{ flex: 1 }} />
        <button
          type="button"
          onClick={() => onRoleRefresh()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#fff",
            border: "1px solid #9BC4E2",
            color: "#1A73B5",
            fontSize: 11.5,
            fontWeight: 600,
            padding: "5px 10px",
            cursor: "pointer",
          }}
        >
          <RefreshCw size={13} strokeWidth={1.6} />
          Refresh Roles
        </button>
      </div>
      <GlobalRoles user={user} />
      <ProjectRoles />
    </div>
  );
}

export default MyRoles;
