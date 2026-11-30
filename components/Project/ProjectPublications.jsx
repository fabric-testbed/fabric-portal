import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { ExternalLink, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import SpinnerWithText from "../common/SpinnerWithText";
import { getPublicationsByProject } from "@/services/publicationService";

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
  cursor: "pointer",
};

const tdStyle = {
  padding: "10px 14px",
  borderBottom: "1px solid var(--fp-border-soft)",
  fontSize: 12,
  color: "var(--fp-ink-body)",
};

function ProjectPublications({ projectId }) {
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState("year");
  const [sortDir, setSortDir] = useState("desc");

  useEffect(() => {
    const loadPublications = async () => {
      try {
        const { data } = await getPublicationsByProject(projectId);
        setPublications(data.results || []);
      } catch (err) {
        toast.error("Failed to load publications.");
      } finally {
        setLoading(false);
      }
    };
    loadPublications();
  }, [projectId]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir(field === "year" ? "desc" : "asc");
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown size={12} style={{ marginLeft: 4, color: "var(--fp-faint)" }} />;
    return sortDir === "asc"
      ? <ArrowUp size={12} style={{ marginLeft: 4 }} />
      : <ArrowDown size={12} style={{ marginLeft: 4 }} />;
  };

  const getFieldValue = (pub, field) => {
    if (field === "authors") {
      return (pub.authors || []).map((a) => a.author_name || a.display_name).join(", ").toLowerCase();
    }
    return (pub[field] || "").toLowerCase();
  };

  const sorted = [...publications].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    return dir * getFieldValue(a, sortField).localeCompare(getFieldValue(b, sortField));
  });

  if (loading) {
    return <SpinnerWithText text="Loading publications..." />;
  }

  const trackerLink = (
    <div style={{ marginBottom: 10, fontSize: 12, color: "var(--fp-muted)" }}>
      Used FABRIC in your research?{" "}
      <a href="https://publications.fabric-testbed.net/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--fp-blue)", fontWeight: 500 }}>
        Submit your publication <ExternalLink size={11} style={{ marginLeft: 2, verticalAlign: "middle" }} />
      </a>
    </div>
  );

  if (publications.length === 0) {
    return (
      <div>
        {trackerLink}
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
          No publications associated with this project yet.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        {trackerLink}
        <div style={{ fontSize: 12, color: "var(--fp-muted)" }}>
          Displaying <strong>{publications.length}</strong> publications
        </div>
      </div>
      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, minWidth: 250 }} onClick={() => handleSort("title")}>
                Title {getSortIcon("title")}
              </th>
              <th style={{ ...thStyle, width: 80 }} onClick={() => handleSort("year")}>
                Year {getSortIcon("year")}
              </th>
              <th style={{ ...thStyle, minWidth: 200 }} onClick={() => handleSort("authors")}>
                Researchers {getSortIcon("authors")}
              </th>
              <th style={{ ...thStyle, minWidth: 180 }} onClick={() => handleSort("venue")}>
                Venue {getSortIcon("venue")}
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((pub) => {
              const authors = (pub.authors || [])
                .map((a) => a.author_name || a.display_name)
                .join(", ");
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
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default ProjectPublications;
