import React from "react";
import AddPersonnel from "./AddPersonnel";
import ProjectUserTable from "./ProjectUserTable";

const sectionHeader = {
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "#1B3A5C",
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
        <section style={{ border: "1px solid #E2E6EA", background: "#fff", marginTop: 16 }}>
          <div style={{
            padding: "10px 14px",
            borderBottom: "1px solid #E2E6EA",
            background: "#F7F9FB",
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
        <div style={{ border: "1px solid #CFE4F5", background: "#EAF4FB", padding: "11px 14px", fontSize: 12, color: "#1B3A5C" }}>
          {`This project has no ${personnelType}.`}
        </div>
      )}
    </div>
  );
};

export default ProjectPersonnel;
