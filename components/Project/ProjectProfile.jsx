import React from "react";
import toLocaleTime from "../../utils/toLocaleTime";
import Link from "next/link";
import safeParse from "@/utils/safeHtml";
import { LogIn } from "lucide-react";

const sectionHeaderStyle = {
  padding: "9px 14px",
  borderBottom: "1px solid var(--fp-border)",
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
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
          <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--fp-ink)", marginBottom: 6 }}>{title}</div>
          <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
            The <strong>{title}</strong> information is set as private.
          </div>
        </div>
      );
    }
    if (users.length === 0) {
      return (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--fp-ink)", marginBottom: 6 }}>{title}</div>
          <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
            This project doesn&apos;t have any {title.toLowerCase()}.
          </div>
        </div>
      );
    }
    return (
      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>{title}</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Name", "Email", "ID"].map((h) => (
                <th key={h} style={{ padding: "9px 14px", background: "var(--fp-surface-alt)", borderBottom: "1px solid var(--fp-border)", fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fp-faint)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={i}>
                <td style={{ padding: "9px 14px", borderBottom: "1px solid var(--fp-border-soft)", fontSize: 12 }}>
                  <Link href={`/user/public-profile/${u.uuid}`}>{u.name}</Link>
                </td>
                <td style={{ padding: "9px 14px", borderBottom: "1px solid var(--fp-border-soft)", fontSize: 11.5, color: "var(--fp-muted)" }}>{u.email}</td>
                <td style={{ padding: "9px 14px", borderBottom: "1px solid var(--fp-border-soft)", fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, color: "var(--fp-muted)" }}>{u.uuid}</td>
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
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--fp-faint)", marginBottom: 9 }}>
        <Link href="/experiments/projects" style={{ color: "var(--fp-blue)" }}>Projects</Link>
        <span>/</span>
        <span style={{ color: "var(--fp-ink-body)" }}>{project.name}</span>
      </div>

      {/* Title bar */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", marginBottom: 12 }}>
        <h1 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>{project.name}</h1>
        <div style={{ flex: 1 }} />
        <Link href="/experiments/projects" style={{ textDecoration: "none" }}>
          <button type="button" style={{
            display: "flex", alignItems: "center", gap: 7,
            background: "transparent", border: "1px solid var(--fp-blue)", color: "var(--fp-blue)",
            fontSize: 12, fontWeight: 600, padding: "0 12px", height: 30, cursor: "pointer",
          }}>
            <LogIn size={14} strokeWidth={1.5} />
            Back to Project List
          </button>
        </Link>
      </div>

      {/* Basic info */}
      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>Basic information</div>
        <div style={{ padding: "11px 14px", display: "grid", gridTemplateColumns: "112px minmax(0, 1fr)", gap: "8px 12px", fontSize: 12 }}>
          <span style={{ color: "var(--fp-faint)" }}>Project ID</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "var(--fp-ink-body)", fontSize: 11, wordBreak: "break-all" }}>{project.uuid}</span>
          <span style={{ color: "var(--fp-faint)" }}>Description</span>
          <span style={{ color: "var(--fp-ink-body)", lineHeight: 1.5 }}>{safeParse(project.description || "")}</span>
          <span style={{ color: "var(--fp-faint)" }}>Facility</span>
          <span style={{ color: "var(--fp-ink-body)" }}>{project.facility}</span>
          {project.modified && (
            <>
              <span style={{ color: "var(--fp-faint)" }}>Modified Time</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "var(--fp-ink-body)" }}>{toLocaleTime(project.modified)}</span>
            </>
          )}
          {project.created && (
            <>
              <span style={{ color: "var(--fp-faint)" }}>Created At</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "var(--fp-ink-body)" }}>{toLocaleTime(project.created)}</span>
            </>
          )}
          {project.creator_name && (
            <>
              <span style={{ color: "var(--fp-faint)" }}>Creator Name</span>
              <span style={{ color: "var(--fp-ink-body)" }}>{project.creator_name}</span>
            </>
          )}
          {project.creator_email && (
            <>
              <span style={{ color: "var(--fp-faint)" }}>Creator Email</span>
              <span style={{ color: "var(--fp-ink-body)" }}>{project.creator_email}</span>
            </>
          )}
        </div>
      </section>

      {/* Personnel */}
      {projectPersonnelSection("Project Owners", project.project_owners)}
      {projectPersonnelSection("Project Members", project.project_members)}

      {/* Funding */}
      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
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
            <span style={{ fontSize: 11.5, color: "var(--fp-faint)" }}>This project has no funding added yet.</span>
          )}
        </div>
      </section>

      {/* Community */}
      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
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
            <span style={{ fontSize: 11.5, color: "var(--fp-faint)" }}>This project has no community tag added yet.</span>
          )}
        </div>
      </section>
    </div>
  );
}

export default ProjectProfile;
