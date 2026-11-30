import React, { useState, useEffect } from "react";
import KeyCards from "../SshKey/KeyCards";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "react-toastify";
import { Link as LinkIcon, ExternalLink, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { getPublicationsByAuthor } from "@/services/publicationService";

const thStyle = {
  padding: "9px 14px",
  background: "var(--fp-surface-alt)",
  borderBottom: "1px solid var(--fp-border)",
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "var(--fp-faint)",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "10px 14px",
  borderBottom: "1px solid var(--fp-border-soft)",
  fontSize: 12,
  color: "var(--fp-ink-body)",
};

const sectionHeader = {
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
  marginBottom: 10,
  marginTop: 24,
};

function PublicUserProfile() {
  const params = useParams();

  const [user, setUser] = useState({
    "affiliation": "",
    "email": "",
    "name": "",
    "uuid": "",
    "profile": {
      "bio": "",
      "job": "",
      "pronouns": "",
      "website": "",
      "other_identities": []
    },
    "roles": [],
    "sshkeys": []
  });

  const basicRows = [
    { display: "Name", field: "name" },
    { display: "Email", field: "email" },
    { display: "Affiliation", field: "affiliation" },
    { display: "UUID", field: "uuid" }
  ];

  const profileRows = [
    { display: "Bio", field: "bio" },
    { display: "Pronouns", field: "pronouns" },
    { display: "Job Title", field: "job" },
    { display: "Website", field: "website" }
  ];

  useEffect(() => {
    const loadUser = async () => {
      const userId = params.id;
      if (!userId) return;

      try {
        const res = await fetch(`/api/people/${userId}?as_self=false`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = await res.json();
        const userData = body.results?.[0];
        if (userData) setUser(userData);
      } catch (err) {
        toast.error("Failed to load user information.");
      }
    };

    loadUser();
  }, []);

  const [publications, setPublications] = useState([]);
  const [pubSortField, setPubSortField] = useState("year");
  const [pubSortDir, setPubSortDir] = useState("desc");

  useEffect(() => {
    if (!user.uuid) return;
    const loadPublications = async () => {
      try {
        const { data } = await getPublicationsByAuthor(user.uuid);
        setPublications(data.results || []);
      } catch {
        // silently fail — publications are supplementary
      }
    };
    loadPublications();
  }, [user.uuid]);

  const handlePubSort = (field) => {
    if (pubSortField === field) {
      setPubSortDir(pubSortDir === "asc" ? "desc" : "asc");
    } else {
      setPubSortField(field);
      setPubSortDir(field === "year" ? "desc" : "asc");
    }
  };

  const getPubSortIcon = (field) => {
    if (pubSortField !== field) return <ArrowUpDown size={12} style={{ marginLeft: 4, color: "var(--fp-faint)" }} />;
    return pubSortDir === "asc" ? <ArrowUp size={12} style={{ marginLeft: 4 }} /> : <ArrowDown size={12} style={{ marginLeft: 4 }} />;
  };

  const getPubFieldValue = (pub, field) => {
    if (field === "authors") {
      return (pub.authors || []).map((a) => a.author_name || a.display_name).join(", ").toLowerCase();
    }
    if (field === "project_name") {
      return (pub.project_name || "").toLowerCase();
    }
    return (pub[field] || "").toLowerCase();
  };

  const sortedPublications = [...publications].sort((a, b) => {
    const dir = pubSortDir === "asc" ? 1 : -1;
    return dir * getPubFieldValue(a, pubSortField).localeCompare(getPubFieldValue(b, pubSortField));
  });

  const parseRoles = (roles) => {
    const projectRoles = {};
    const globalRoles = [];

    const globalRolesMapping = {
      "fabric-active-users": "FABRIC Active User",
      "facility-operators": "Facility Operator",
      "project-leads": "Project Lead",
      "Jupyterhub": "Jupyterhub",
      "portal-admins": "Portal Admin",
    }

    const projectRolesMapping = {
      "-pc": "Project Creator",
      "-po": "Project Owner",
      "-pm": "Project Member"
    }

    for (const role of roles) {
      if (!role.name.includes("approval-committee")){
        if (Object.keys(globalRolesMapping).includes(role.name)) {
          globalRoles.push({
            "name": globalRolesMapping[role.name],
            "description": role.description
          })
        } else {
          const suffix = role.name.slice(-3);
          const projectRole = projectRolesMapping[suffix];
          if (!projectRole) continue;
          const projectID = role.name.substring(0, role.name.length - 3);
          if (!Object.keys(projectRoles).includes(projectID)) {
            projectRoles[projectID] = {
              projectName: role.description,
              projectRoles: projectRole
            };
          } else {
            const r = projectRoles[projectID].projectRoles;
            projectRoles[projectID].projectRoles = `${r} / ${projectRole}`;
          }
        }
      }
    }

    return { projectRoles, globalRoles }
  };

  const parseIdentityStr = (id) => {
    if (id.type === "google_scholar") {
      return (
        <a href={`https://scholar.google.com/citations?user=${id.identity}`} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--fp-blue)" }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{`Google Scholar [ID: ${id.identity}]`}</span>
          <LinkIcon size={12} />
        </a>
      );
    } else if (id.type === "orcid") {
      return (
        <a href={`https://orcid.org/${id.identity}`} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--fp-blue)" }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{`ORCID [ID: ${id.identity}]`}</span>
          <LinkIcon size={12} />
        </a>
      );
    } else {
      return (
        <a href={id.identity} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--fp-blue)" }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{`Other [Link: ${id.identity}]`}</span>
          <LinkIcon size={12} />
        </a>
      );
    }
  };

  const roles = user.roles ? parseRoles(user.roles) : [];

  // Build basic info rows
  const allInfoRows = [];
  basicRows.forEach(row => {
    if (user[row.field]) allInfoRows.push({ label: row.display, value: user[row.field] });
  });
  if (user.profile) {
    profileRows.forEach(row => {
      if (user.profile[row.field]) allInfoRows.push({ label: row.display, value: user.profile[row.field] });
    });
  }

  return (
    <div style={{ padding: "14px 18px 26px" }}>
      <h1 style={{ margin: "0 0 16px", fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>
        Public User Profile — {user.name}
      </h1>

      {/* Basic Information */}
      <div style={sectionHeader}>Basic Information</div>
      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 4 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {allInfoRows.map((row, i) => (
              <tr key={i}>
                <td style={{ ...tdStyle, fontWeight: 600, width: 140, color: "var(--fp-ink)" }}>{row.label}</td>
                <td style={{ ...tdStyle, fontFamily: row.label === "UUID" ? "'JetBrains Mono', monospace" : "inherit", fontSize: row.label === "UUID" ? 11 : 12 }}>
                  {row.value}
                </td>
              </tr>
            ))}
            {user.profile && user.profile.other_identities && user.profile.other_identities.length > 0 && (
              <tr>
                <td style={{ ...tdStyle, fontWeight: 600, width: 140, color: "var(--fp-ink)" }}>Other Identities</td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {user.profile.other_identities.map((id, index) => (
                      <span key={index} style={{ background: "var(--fp-surface-alt)", border: "1px solid var(--fp-border)", padding: "3px 8px" }}>
                        {parseIdentityStr(id)}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* Project Roles */}
      <div style={sectionHeader}>Project Roles</div>
      {!user.roles && (
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
          The user sets <strong>Roles</strong> as private information.
        </div>
      )}
      {user.roles && user.roles.length === 0 && (
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
          The user doesn&apos;t have any role.
        </div>
      )}
      {roles.projectRoles && Object.keys(roles.projectRoles).length > 0 && (
        <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ ...thStyle, minWidth: 200 }}>Project</th>
                <th style={{ ...thStyle, minWidth: 160 }}>Roles</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(roles.projectRoles).map((projectID, index) => (
                <tr key={index}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>
                    <Link href={`/projects/${projectID}`}>{roles.projectRoles[projectID].projectName}</Link>
                  </td>
                  <td style={tdStyle}>{roles.projectRoles[projectID].projectRoles}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* SSH Keys */}
      <div style={sectionHeader}>SSH Keys</div>
      {!user.sshkeys && (
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
          The user sets <strong>SSH Keys</strong> as private information.
        </div>
      )}
      {user.sshkeys && user.sshkeys.length === 0 && (
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
          The user doesn&apos;t have any sliver key.
        </div>
      )}
      {user.sshkeys && user.sshkeys.length > 0 && (
        <KeyCards keys={user.sshkeys} disableKeyDelete={true} />
      )}

      {/* Publications */}
      <div style={sectionHeader}>Publications</div>
      {publications.length === 0 ? (
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
          No publications found.
        </div>
      ) : (
        <div>
          <div style={{ textAlign: "right", fontSize: 12, color: "var(--fp-muted)", marginBottom: 8 }}>
            Displaying <strong>{publications.length}</strong> publications
          </div>
          <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, minWidth: 250, cursor: "pointer" }} onClick={() => handlePubSort("title")}>
                    Title {getPubSortIcon("title")}
                  </th>
                  <th style={{ ...thStyle, width: 80, cursor: "pointer" }} onClick={() => handlePubSort("year")}>
                    Year {getPubSortIcon("year")}
                  </th>
                  <th style={{ ...thStyle, minWidth: 200, cursor: "pointer" }} onClick={() => handlePubSort("authors")}>
                    Researchers {getPubSortIcon("authors")}
                  </th>
                  <th style={{ ...thStyle, minWidth: 180, cursor: "pointer" }} onClick={() => handlePubSort("venue")}>
                    Venue {getPubSortIcon("venue")}
                  </th>
                  <th style={{ ...thStyle, minWidth: 150, cursor: "pointer" }} onClick={() => handlePubSort("project_name")}>
                    Fabric Project {getPubSortIcon("project_name")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedPublications.map((pub) => {
                  const authors = (pub.authors || []).map((a) => a.author_name || a.display_name).join(", ");
                  return (
                    <tr key={pub.uuid}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>
                        {pub.link ? (
                          <a href={pub.link} target="_blank" rel="noopener noreferrer" style={{ color: "var(--fp-blue)" }}>
                            {pub.title} <ExternalLink size={12} style={{ marginLeft: 2 }} />
                          </a>
                        ) : (
                          pub.title
                        )}
                      </td>
                      <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{pub.year}</td>
                      <td style={{ ...tdStyle, fontSize: 11.5, color: "var(--fp-muted)" }}>{authors}</td>
                      <td style={{ ...tdStyle, fontSize: 11.5, color: "var(--fp-muted)" }}>{pub.venue}</td>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>
                        {pub.project_uuid ? (
                          <a href={`/experiments/projects/${pub.project_uuid}#info`} style={{ color: "var(--fp-blue)" }}>
                            {pub.project_name} <ExternalLink size={12} style={{ marginLeft: 2 }} />
                          </a>
                        ) : (
                          pub.project_name || ""
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </div>
      )}
    </div>
  );
}

export default PublicUserProfile;
