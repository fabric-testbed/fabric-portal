import React from "react";
import toLocaleTime from "../../utils/toLocaleTime";
import Link from "next/link";
import safeParse from "@/utils/safeHtml";
import { LogIn } from "lucide-react";

const sectionHeaderStyle = {
  padding: "9px 14px",
  borderBottom: "1px solid #E2E6EA",
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "#1B3A5C",
};

const parseFundingStr = (funding) => {
  if (funding.agency === "Other") {
    return `${funding.agency_other} ${funding.award_number ? `| ${funding.award_number}` : ""} ${funding.award_amount ? `| ${funding.award_amount}` : ""}`;
  } else if (funding.agency === "NSF") {
    return `${funding.agency} ${funding.directorate ? `| ${funding.directorate}` : ""} ${funding.award_number ? `| ${funding.award_number}` : ""} ${funding.award_amount ? `| ${funding.award_amount}` : ""}`;
  } else {
    return `${funding.agency} ${funding.award_number ? `| ${funding.award_number}` : ""} ${funding.award_amount ? `| ${funding.award_amount}` : ""}`;
  }
};

function ProjectProfile({ project }) {
  const projectPersonnelSection = (title, users) => {
    if (!users) {
      return (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "#1B3A5C", marginBottom: 6 }}>{title}</div>
          <div style={{ border: "1px solid #CFE4F5", background: "#EAF4FB", padding: "11px 14px", fontSize: 12, color: "#1B3A5C" }}>
            The <strong>{title}</strong> information is set as private.
          </div>
        </div>
      );
    }
    if (users.length === 0) {
      return (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "#1B3A5C", marginBottom: 6 }}>{title}</div>
          <div style={{ border: "1px solid #CFE4F5", background: "#EAF4FB", padding: "11px 14px", fontSize: 12, color: "#1B3A5C" }}>
            This project doesn&apos;t have any {title.toLowerCase()}.
          </div>
        </div>
      );
    }
    return (
      <section style={{ border: "1px solid #E2E6EA", background: "#fff", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>{title}</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Name", "Email", "ID"].map((h) => (
                <th key={h} style={{ padding: "9px 14px", background: "#F7F9FB", borderBottom: "1px solid #E2E6EA", fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#9BA3AE" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={i}>
                <td style={{ padding: "9px 14px", borderBottom: "1px solid #F0F2F5", fontSize: 12 }}>
                  <Link href={`/user/public-profile/${u.uuid}`}>{u.name}</Link>
                </td>
                <td style={{ padding: "9px 14px", borderBottom: "1px solid #F0F2F5", fontSize: 11.5, color: "#5A6370" }}>{u.email}</td>
                <td style={{ padding: "9px 14px", borderBottom: "1px solid #F0F2F5", fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, color: "#5A6370" }}>{u.uuid}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "#9BA3AE", marginBottom: 9 }}>
        <Link href="/experiments/projects" style={{ color: "#1A73B5" }}>Projects</Link>
        <span>/</span>
        <span style={{ color: "#2D3540" }}>{project.name}</span>
      </div>

      {/* Title bar */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", marginBottom: 12 }}>
        <h1 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "#1B3A5C" }}>{project.name}</h1>
        <div style={{ flex: 1 }} />
        <Link href="/experiments/projects" style={{ textDecoration: "none" }}>
          <button type="button" style={{
            display: "flex", alignItems: "center", gap: 7,
            background: "transparent", border: "1px solid #1A73B5", color: "#1A73B5",
            fontSize: 12, fontWeight: 600, padding: "0 12px", height: 30, cursor: "pointer",
          }}>
            <LogIn size={14} strokeWidth={1.5} />
            Back to Project List
          </button>
        </Link>
      </div>

      {/* Basic info */}
      <section style={{ border: "1px solid #E2E6EA", background: "#fff", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>Basic information</div>
        <div style={{ padding: "11px 14px", display: "grid", gridTemplateColumns: "112px minmax(0, 1fr)", gap: "8px 12px", fontSize: 12 }}>
          <span style={{ color: "#9BA3AE" }}>Project ID</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#2D3540", fontSize: 11, wordBreak: "break-all" }}>{project.uuid}</span>
          <span style={{ color: "#9BA3AE" }}>Description</span>
          <span style={{ color: "#2D3540", lineHeight: 1.5 }}>{safeParse(project.description || "")}</span>
          <span style={{ color: "#9BA3AE" }}>Facility</span>
          <span style={{ color: "#2D3540" }}>{project.facility}</span>
          {project.modified && (
            <>
              <span style={{ color: "#9BA3AE" }}>Modified Time</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#2D3540" }}>{toLocaleTime(project.modified)}</span>
            </>
          )}
          {project.created && (
            <>
              <span style={{ color: "#9BA3AE" }}>Created At</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#2D3540" }}>{toLocaleTime(project.created)}</span>
            </>
          )}
          {project.creator_name && (
            <>
              <span style={{ color: "#9BA3AE" }}>Creator Name</span>
              <span style={{ color: "#2D3540" }}>{project.creator_name}</span>
            </>
          )}
          {project.creator_email && (
            <>
              <span style={{ color: "#9BA3AE" }}>Creator Email</span>
              <span style={{ color: "#2D3540" }}>{project.creator_email}</span>
            </>
          )}
        </div>
      </section>

      {/* Personnel */}
      {projectPersonnelSection("Project Owners", project.project_owners)}
      {projectPersonnelSection("Project Members", project.project_members)}

      {/* Funding */}
      <section style={{ border: "1px solid #E2E6EA", background: "#fff", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>Funding Information</div>
        <div style={{ padding: "11px 14px" }}>
          {project.project_funding && project.project_funding.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {project.project_funding.map((f, i) => (
                <span key={i} style={{ fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#2196C9", padding: "3px 7px" }}>
                  {parseFundingStr(f)}
                </span>
              ))}
            </div>
          ) : (
            <span style={{ fontSize: 11.5, color: "#9BA3AE" }}>This project has no funding added yet.</span>
          )}
        </div>
      </section>

      {/* Community */}
      <section style={{ border: "1px solid #E2E6EA", background: "#fff" }}>
        <div style={sectionHeaderStyle}>Community</div>
        <div style={{ padding: "11px 14px" }}>
          {project.communities && project.communities.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {project.communities.map((c, i) => (
                <span key={i} style={{ fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#2196C9", padding: "3px 7px" }}>
                  {c}
                </span>
              ))}
            </div>
          ) : (
            <span style={{ fontSize: 11.5, color: "#9BA3AE" }}>This project has no community tag added yet.</span>
          )}
        </div>
      </section>
    </div>
  );
}

export default ProjectProfile;
