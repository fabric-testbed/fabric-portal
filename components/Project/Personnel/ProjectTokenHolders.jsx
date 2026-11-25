import React from "react";
import ProjectUserTable from "./ProjectUserTable";
import { default as portalData } from "../../../services/portalData.json";
import { LogIn } from "lucide-react";

const sectionHeader = {
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "#1B3A5C",
};

const ProjectTokenHolders = ({ token_holders, urlSuffix, isTokenHolder,
  isFO, personnelType, project_members, projectExpired, onUpdateTokenHolders }) => {

  return (
    <div>
      {/* Info banner */}
      <div style={{ border: "1px solid #CFE4F5", background: "#EAF4FB", padding: "10px 14px", fontSize: 12, color: "#1B3A5C", marginBottom: 16 }}>
        Users running long-lived experiments supported by unattended automated tools can now request non-renewable long-lived API Tokens (lifetime up to 9 weeks).
        {" "}For more information, please read this guide article:{" "}
        <a href={portalData.learnArticles.guideToLongLivedTokens} target="_blank" rel="noreferrer" style={{ color: "#1A73B5" }}>
          Using long-lived API Tokens
        </a>.
      </div>

      {/* Add Token Holders (FO only) */}
      {isFO && !projectExpired && (
        <section style={{ border: "1px solid #E2E6EA", background: "#fff", marginBottom: 16 }}>
          <div style={{
            padding: "10px 14px",
            borderBottom: "1px solid #E2E6EA",
            background: "#F7F9FB",
          }}>
            <span style={sectionHeader}>Add Token Holders</span>
          </div>
          <div style={{ padding: "14px" }}>
            <ProjectUserTable
              users={project_members.filter(user => !token_holders.find(holder => holder.uuid === user.uuid))}
              personnelType={personnelType}
              canUpdate={isFO}
              onUpdateUsers={onUpdateTokenHolders}
              inputText={"Filter Project Members..."}
              operation="add"
            />
          </div>
        </section>
      )}

      {/* Manage / View Token Holders */}
      <section style={{ border: "1px solid #E2E6EA", background: "#fff" }}>
        <div style={{
          padding: "10px 14px",
          borderBottom: "1px solid #E2E6EA",
          background: "#F7F9FB",
        }}>
          <span style={sectionHeader}>
            {isFO ? "Manage Token Holders" : "View Token Holders"}
          </span>
        </div>
        <div style={{ padding: "14px" }}>
          {token_holders && token_holders.length > 0 ? (
            <ProjectUserTable
              users={token_holders}
              personnelType={personnelType}
              canUpdate={isFO && !projectExpired}
              onUpdateUsers={onUpdateTokenHolders}
              inputText={`Filter ${personnelType}...`}
              operation="remove"
            />
          ) : (
            <div style={{ border: "1px solid #CFE4F5", background: "#EAF4FB", padding: "11px 14px", fontSize: 12, color: "#1B3A5C" }}>
              {`This project has no long-lived ${personnelType}.`}
            </div>
          )}
        </div>
      </section>

      {/* Request button for non-token-holders */}
      {!isTokenHolder && !isFO && !projectExpired && (
        <button
          onClick={() => window.open(`${portalData.jiraLinks.longlivedTokenRequest}?${urlSuffix}`, "_blank")}
          style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            border: "1px solid #1E7A45", color: "#1E7A45", background: "#fff",
            fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
            cursor: "pointer", marginTop: 14,
          }}
        >
          <LogIn size={14} />
          Request Long-lived Token Access
        </button>
      )}
    </div>
  );
};

export default ProjectTokenHolders;
