import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import { getProjects } from "../../services/projectService.js";
import Link from "next/link";
import Pagination from "../common/Pagination";
import SpinnerWithText from "../common/SpinnerWithText";
import { default as portalData } from "../../services/portalData.json";
import shortenStr from "../../utils/shortenStr.js";

function ProjectRoles() {
  const [projects, setProjects] = useState([]);
  const [projectsCount, setProjectsCount] = useState(0);
  const [pageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSpinner, setShowSpinner] = useState(false);
  const [hasAnyProjects, setHasAnyProjects] = useState(false);

  const getTextfromHTML = (htmlStr) => {
    return new DOMParser()
    .parseFromString(htmlStr, "text/html")
    .documentElement.textContent;
  };

  const reloadProjectsData = useCallback(async (currentPageVal, searchQueryVal) => {
    const offset = (currentPageVal - 1) * pageSize;
    try {
      const { data } = await getProjects("myProjects", offset, pageSize, searchQueryVal);
      setProjects(data.results);
      setProjectsCount(data.total);
    } catch (err) {
      toast.error("Failed to load projects. Please re-try.");
    }
  }, [pageSize]);

  useEffect(() => {
    const loadInitialData = async () => {
      setShowSpinner(true);
      try {
        const { data: res } = await getProjects("myProjects", 0, pageSize);
        setProjects(res.results);
        setProjectsCount(res.total);
        if (res.total > 0) setHasAnyProjects(true);
        setShowSpinner(false);
      } catch (err) {
        setShowSpinner(false);
        toast.error("Failed to load user's projects'. Please re-login.");
      }
    };
    loadInitialData();
  }, []);

  const handleInputChange = (e) => {
    if (searchQuery !== "" && e.target.value === "") {
      setCurrentPage(1);
      setSearchQuery("");
      reloadProjectsData(1, "");
    } else {
      setSearchQuery(e.target.value);
    }
  };

  const handlePaginationClick = (page, pagesCount) => {
    let newPage = currentPage;
    if (page === -1 && currentPage > 1) {
      newPage = currentPage - 1;
    } else if (page === -2 && currentPage < pagesCount) {
      newPage = currentPage + 1;
    } else {
      newPage = page;
    }
    setCurrentPage(newPage);
    reloadProjectsData(newPage, searchQuery);
  };

  const handleProjectsSearch = () => {
    setCurrentPage(1);
    reloadProjectsData(1, searchQuery);
  };

  const raiseInputKeyDown = (e) => {
    if (e.key === "Enter" && e.target.value) {
      handleProjectsSearch();
    }
  };

  const renderFlag = (granted) => {
    const fg = granted ? "var(--fp-status-success-fg)" : "var(--fp-status-error-fg)";
    const iconPath = granted ? "m5 13 4.5 4.5L19 7" : "M18 6 6 18M6 6l12 12";
    const text = granted ? "Yes" : "No";
    return (
      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ stroke: fg }} strokeWidth="2.2">
          <path d={iconPath} />
        </svg>
        <span style={{ fontSize: 11, color: fg }}>{text}</span>
      </span>
    );
  };

  const thStyle = {
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: ".08em",
    textTransform: "uppercase",
    color: "var(--fp-faint)",
    padding: "9px 14px",
    background: "var(--fp-surface-alt)",
    borderBottom: "1px solid var(--fp-border)",
    whiteSpace: "nowrap",
  };

  if (showSpinner) {
    return (
      <div>
        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--fp-ink)", marginBottom: 8 }}>
          Project roles
        </div>
        <SpinnerWithText text={"Loading project roles..."} />
      </div>
    );
  }

  if (!hasAnyProjects) {
    return (
      <div>
        <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--fp-ink)", marginBottom: 8 }}>
          Project roles
        </div>
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)", lineHeight: 1.6 }}>
          We could not find your project. If you meet the{" "}
          <a href={portalData.learnArticles.guideToProjectLeadPolicy} target="_blank" rel="noreferrer">
            FABRIC Project Lead Policy
          </a>, please submit a request via the{" "}
          <Link href="/experiments/projects">Experiment page</Link>. If you are a{" "}
          <a href={portalData.learnArticles.guideToProjectRoles} target="_blank" rel="noreferrer">
            student or other contributor
          </a>, please ask your project lead to add you.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--fp-ink)" }}>
          Project roles
        </span>
        <div style={{ display: "flex", flex: "1 1 320px", minWidth: 0 }}>
          <input
            type="text"
            placeholder="Search by Project Name (at least 3 letters) or Project UUID…"
            value={searchQuery}
            onChange={handleInputChange}
            onKeyDown={raiseInputKeyDown}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              height: 30,
              border: "1px solid var(--fp-border)",
              borderRight: 0,
              background: "var(--fp-surface)",
              fontSize: 12,
              color: "var(--fp-ink-body)",
              padding: "0 10px",
              outline: "none",
            }}
          />
          <button
            type="button"
            onClick={handleProjectsSearch}
            style={{
              background: "var(--fp-surface)",
              border: "1px solid var(--fp-blue)",
              color: "var(--fp-blue)",
              fontSize: 11.5,
              fontWeight: 600,
              padding: "0 14px",
              height: 30,
              cursor: "pointer",
            }}
          >
            Search
          </button>
        </div>
        <span style={{ fontSize: 11.5, color: "var(--fp-muted)" }}>{projectsCount} results.</span>
      </div>

      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, minWidth: 160 }}>Name</th>
              <th style={{ ...thStyle, minWidth: 240 }}>Description</th>
              <th style={{ ...thStyle, minWidth: 82 }}>Facility</th>
              <th style={{ ...thStyle, minWidth: 108 }}>Project Member</th>
              <th style={{ ...thStyle, minWidth: 104 }}>Project Owner</th>
              <th style={{ ...thStyle, minWidth: 116 }}>Long-lived Token</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project, index) => {
              const desc = typeof project.description === "string"
                ? shortenStr(getTextfromHTML(project.description), 200)
                : project.description;
              return (
                <tr key={`project-role-${index}`}>
                  <td style={{ padding: "10px 14px", borderBottom: "1px solid var(--fp-border-soft)", fontSize: 12, fontWeight: 500, lineHeight: 1.4 }}>
                    <Link href={`/projects/${project.uuid}`}>{project.name}</Link>
                  </td>
                  <td style={{ padding: "10px 14px", borderBottom: "1px solid var(--fp-border-soft)", fontSize: 11.5, color: "var(--fp-ink-body)", lineHeight: 1.5 }}>
                    {desc}
                  </td>
                  <td style={{ padding: "10px 14px", borderBottom: "1px solid var(--fp-border-soft)", fontSize: 11.5, color: "var(--fp-muted)" }}>
                    {project.facility}
                  </td>
                  <td style={{ padding: "10px 14px", borderBottom: "1px solid var(--fp-border-soft)" }}>
                    {renderFlag(project.memberships.is_member)}
                  </td>
                  <td style={{ padding: "10px 14px", borderBottom: "1px solid var(--fp-border-soft)" }}>
                    {renderFlag(project.memberships.is_owner)}
                  </td>
                  <td style={{ padding: "10px 14px", borderBottom: "1px solid var(--fp-border-soft)" }}>
                    {renderFlag(project.memberships.is_token_holder)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {projectsCount === 0 && (
          <div style={{ padding: "14px", textAlign: "center", fontSize: 12, color: "var(--fp-faint)" }}>
            No projects found matching your search.
          </div>
        )}
      </section>
      <Pagination
        itemsCount={projectsCount}
        pageSize={pageSize}
        currentPage={currentPage}
        onPageChange={handlePaginationClick}
      />
    </div>
  );
}

export default ProjectRoles;
