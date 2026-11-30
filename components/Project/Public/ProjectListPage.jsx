import React, { useState, useEffect, useCallback } from "react";
import SpinnerWithText from "../../common/SpinnerWithText.jsx";
import Pagination from "../../common/Pagination.jsx";
import { getProjects } from "../../../services/projectService.js";
import { default as portalData } from "../../../services/portalData.json";
import { toast } from "react-toastify";
import { useSearchParams } from "next/navigation";
import { Search, HelpCircle, Info, LogIn } from "lucide-react";
import Link from "next/link";
import shortenStr from "../../../utils/shortenStr";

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

const getTextfromHTML = (htmlStr) => {
  if (!htmlStr) return "";
  return new DOMParser().parseFromString(htmlStr, "text/html").documentElement.textContent;
};

function PublicProjectsList() {
  const searchParams = useSearchParams();

  const [projects, setProjects] = useState([]);
  const [projectsCount, setProjectsCount] = useState(0);
  const [pageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSpinner, setShowSpinner] = useState(false);

  const reloadProjectsData = useCallback(async (currentPageVal, searchQueryVal) => {
    const offset = (currentPageVal - 1) * pageSize;
    try {
      const { data } = await getProjects("allProjects", offset, pageSize, searchQueryVal, "description");
      setProjects(data.results);
      setProjectsCount(data.total);
    } catch {
      toast.error("Failed to load projects. Please re-try.");
    }
  }, [pageSize]);

  useEffect(() => {
    const loadInitialData = async () => {
      setShowSpinner(true);
      let query = "";
      const searchParam = searchParams.get("search");
      if (searchParam) query = searchParam;

      try {
        const { data: res } = await getProjects("allProjects", 0, pageSize, query);
        setProjects(res.results);
        setProjectsCount(res.total);
        setSearchQuery(query);
      } catch {
        // Silent failure
      } finally {
        setShowSpinner(false);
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
    if (page === -1 && currentPage > 1) newPage = currentPage - 1;
    else if (page === -2 && currentPage < pagesCount) newPage = currentPage + 1;
    else newPage = page;
    setCurrentPage(newPage);
    reloadProjectsData(newPage, searchQuery);
  };

  const handleSearch = () => {
    setCurrentPage(1);
    reloadProjectsData(1, searchQuery);
  };

  const raiseInputKeyDown = (e) => {
    if (e.key === "Enter" && e.target.value) {
      handleSearch();
    }
  };

  return (
    <div>
      {/* Sign-in banner */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8,
        border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "10px 14px", fontSize: 12, color: "var(--fp-ink)", marginBottom: 14,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Info size={14} />
          <span>
            You are browsing <strong>public projects</strong>. Sign in to get access to project / slice / token / SSH keys management features.
          </span>
        </div>
        <a href="/login" style={{
          display: "inline-flex", alignItems: "center", gap: 5,
          border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
          fontSize: 12, fontWeight: 600, padding: "0 12px", height: 28,
          textDecoration: "none",
        }}>
          <LogIn size={13} /> Sign in
        </a>
      </div>

      {/* Heading */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <h1 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>Public Projects</h1>
        <a
          href={portalData.learnArticles.guideToProjectPermissions}
          target="_blank"
          rel="noreferrer"
          style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--fp-blue)", textDecoration: "none" }}
        >
          <HelpCircle size={14} /> User Guide
        </a>
      </div>

      {/* Search bar */}
      <div style={{ display: "flex", marginBottom: 12 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 6, flex: "1 1 0", minWidth: 0,
          height: 32, border: "1px solid var(--fp-border)", borderRight: 0, background: "var(--fp-surface)", padding: "0 10px",
        }}>
          <Search size={13} color="#9BA3AE" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search by project name and description..."
            value={searchQuery}
            onChange={handleInputChange}
            onKeyDown={raiseInputKeyDown}
            style={{ flex: "1 1 0", minWidth: 0, border: 0, outline: "none", fontSize: 12, color: "var(--fp-ink-body)", background: "transparent" }}
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          style={{
            background: "var(--fp-surface)", border: "1px solid var(--fp-blue)", color: "var(--fp-blue)",
            fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32, cursor: "pointer",
          }}
        >
          Search
        </button>
      </div>

      {showSpinner && <SpinnerWithText text={"Loading projects..."} />}

      {!showSpinner && (
        <div>
          {/* Results count */}
          <div style={{ fontSize: 12, color: "var(--fp-muted)", marginBottom: 10 }}>
            {projectsCount} results.
          </div>

          {projectsCount === 0 ? (
            <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
              No projects found. Please update your search query and re-try.
            </div>
          ) : (
            <>
            <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ ...thStyle, minWidth: 160 }}>Name</th>
                    <th style={{ ...thStyle, minWidth: 240 }}>Description</th>
                    <th style={{ ...thStyle, minWidth: 140 }}>Community</th>
                    <th style={{ ...thStyle, width: 70 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project, i) => (
                    <tr key={project.uuid || i}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>
                        <Link href={`/experiments/public-projects/${project.uuid}`}>{project.name}</Link>
                      </td>
                      <td style={{ ...tdStyle, fontSize: 11.5, lineHeight: 1.5 }}>
                        {shortenStr(getTextfromHTML(project.description), 160)}
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                          {(project.communities || []).map((c, ci) => (
                            <span key={ci} style={{ fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#2196C9", padding: "2px 6px", whiteSpace: "nowrap" }}>
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <Link
                          href={`/experiments/public-projects/${project.uuid}`}
                          style={{
                            border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
                            fontSize: 11, fontWeight: 600, padding: "3px 10px",
                            textDecoration: "none", whiteSpace: "nowrap",
                          }}
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <Pagination
              itemsCount={projectsCount}
              pageSize={pageSize}
              currentPage={currentPage}
              onPageChange={handlePaginationClick}
            />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default PublicProjectsList;
