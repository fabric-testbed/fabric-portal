import React, { useState } from "react";
import ProjectPersonnel from "./ProjectPersonnel";
import ProjectTokenHolders from "./ProjectTokenHolders.jsx";

const ProjectMemberships = ({ canUpdate, owners, members, token_holders, urlSuffix, isTokenHolder, isFO,
  projectExpired, onUpdateTokenHolders, onUpdateUsers }) => {
  const [activeTab, setActiveTab] = useState("owners");

  const tabs = [
    { id: "owners", label: "Project Owners" },
    { id: "members", label: "Project Members" },
    { id: "tokenHolders", label: "Long-lived Token Holders" },
  ];

  const tabStyle = (isActive) => ({
    background: "transparent",
    border: "none",
    borderBottom: isActive ? "2px solid var(--fp-blue)" : "2px solid transparent",
    color: isActive ? "var(--fp-ink)" : "var(--fp-muted)",
    fontSize: 12.5,
    fontWeight: isActive ? 600 : 400,
    padding: "8px 14px",
    cursor: "pointer",
  });

  return (
    <div>
      {/* Sub-tabs */}
      <div style={{ display: "flex", gap: 2, borderBottom: "1px solid var(--fp-border)", marginBottom: 16 }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={tabStyle(activeTab === tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "owners" && (
        <ProjectPersonnel
          personnelType={"Project Owners"}
          canUpdate={canUpdate}
          users={owners}
          onUpdateUsers={onUpdateUsers}
        />
      )}
      {activeTab === "members" && (
        <ProjectPersonnel
          personnelType={"Project Members"}
          canUpdate={canUpdate}
          users={members}
          onUpdateUsers={onUpdateUsers}
        />
      )}
      {activeTab === "tokenHolders" && (
        <ProjectTokenHolders
          personnelType={"Token Holders"}
          token_holders={token_holders}
          project_members={members}
          urlSuffix={urlSuffix}
          isTokenHolder={isTokenHolder}
          isFO={isFO}
          projectExpired={projectExpired}
          onUpdateTokenHolders={onUpdateTokenHolders}
        />
      )}
    </div>
  );
};

export default ProjectMemberships;
