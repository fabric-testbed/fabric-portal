import React from "react";
import AddPersonnel from "./AddPersonnel";
import ProjectUserTable from "./ProjectUserTable";

const sectionHeader = {
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
};

const ProjectPersonnel = ({ canUpdate, personnelType, users, isFO, onUpdateUsers }) => {
  return (
    <div>
      {canUpdate && (
        <AddPersonnel
          personnelType={personnelType}
          onUpdateUsers={onUpdateUsers}
          users={users}
        />
      )}

      {users.length > 0 && (
        <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginTop: 16 }}>
          <div style={{
            padding: "10px 14px",
            borderBottom: "1px solid var(--fp-border)",
            background: "var(--fp-surface-alt)",
          }}>
            <span style={sectionHeader}>
              {canUpdate ? `Manage ${personnelType}` : `View ${personnelType}`}
            </span>
          </div>
          <div style={{ padding: "14px" }}>
            <ProjectUserTable
              users={users}
              personnelType={personnelType}
              canUpdate={canUpdate}
              isFO={isFO}
              onUpdateUsers={onUpdateUsers}
              inputText={`Filter ${personnelType}...`}
              operation="remove"
            />
          </div>
        </section>
      )}

      {users.length === 0 && !canUpdate && (
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
          {`This project has no ${personnelType}.`}
        </div>
      )}
    </div>
  );
};

export default ProjectPersonnel;
