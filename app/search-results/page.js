"use client";

import React, { useState, useCallback, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import SpinnerWithText from "../../components/common/SpinnerWithText";
import Pagination from "../../components/common/Pagination";
import { getProjects } from "../../services/projectService.js";
import { getFullPeopleByName } from "../../services/peopleService";
import toLocaleTime from "../../utils/toLocaleTime";
import shortenStr from "../../utils/shortenStr";
import { toast } from "react-toastify";
import { Search } from "lucide-react";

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
  return new DOMParser().parseFromString(htmlStr, "text/html").documentElement.textContent;
};

function SearchResults() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("query") || "");
  const [people, setPeople] = useState([]);
  const [pageSize] = useState(5);
  const [projects, setProjects] = useState([]);
  const [currentProjectPage, setCurrentProjectPage] = useState(1);
  const [currentPeoplePage, setCurrentPeoplePage] = useState(1);
  const [showSpinner, setShowSpinner] = useState(false);
  const [projectCount, setProjectCount] = useState(0);
  const [peopleCount, setPeopleCount] = useState(0);

  const queryRef = useRef(query);
  queryRef.current = query;
  const pageSizeRef = useRef(pageSize);
  pageSizeRef.current = pageSize;

  const reloadProjectsData = useCallback(async (page) => {
    const limit = pageSizeRef.current;
    const offset = (page - 1) * limit;
    try {
      const { data } = await getProjects("allProjects", offset, limit, queryRef.current, "description");
      const projectsList = data.results.map((p) => ({
        ...p,
        created_time: toLocaleTime(p.created),
      }));
      setProjects(projectsList);
      setProjectCount(data.total);
    } catch (err) {
      toast.error("Failed to load project search results. Please re-try.");
    }
  }, []);

  const reloadPeopleData = useCallback(async (page) => {
    const limit = pageSizeRef.current;
    const offset = (page - 1) * limit;
    try {
      const { data } = await getFullPeopleByName(offset, limit, queryRef.current);
      setPeople(data.results);
      setPeopleCount(data.total);
    } catch (err) {
      toast.error("Failed to load people search results. Please re-try.");
    }
  }, []);

  useEffect(() => {
    const initial = searchParams.get("query");
    if (initial && initial.length >= 3) {
      queryRef.current = initial;
      setShowSpinner(true);
      Promise.all([reloadProjectsData(1), reloadPeopleData(1)]).finally(() =>
        setShowSpinner(false)
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = useCallback(async () => {
    if (!queryRef.current || queryRef.current.length < 3) return;
    setCurrentPeoplePage(1);
    setCurrentProjectPage(1);
    setShowSpinner(true);
    try {
      await Promise.all([reloadProjectsData(1), reloadPeopleData(1)]);
    } finally {
      setShowSpinner(false);
    }
  }, [reloadProjectsData, reloadPeopleData]);

  const raiseInputKeyDown = useCallback((e) => {
    if (e.key === "Enter" && e.target.value.length >= 3) {
      handleSearch();
    }
  }, [handleSearch]);

  const handleProjectPaginationClick = useCallback((page, pagesCount) => {
    setCurrentProjectPage((prev) => {
      const nextPage = page === -1 ? prev - 1 : page === -2 ? prev + 1 : page;
      if (nextPage < 1 || nextPage > pagesCount) return prev;
      reloadProjectsData(nextPage);
      return nextPage;
    });
  }, [reloadProjectsData]);

  const handlePeoplePaginationClick = useCallback((page, pagesCount) => {
    setCurrentPeoplePage((prev) => {
      const nextPage = page === -1 ? prev - 1 : page === -2 ? prev + 1 : page;
      if (nextPage < 1 || nextPage > pagesCount) return prev;
      reloadPeopleData(nextPage);
      return nextPage;
    });
  }, [reloadPeopleData]);

  return (
    <div style={{ padding: "14px 18px 26px" }}>
      <h1 style={{ margin: "0 0 12px", fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>Search Results</h1>

      {/* Search box */}
      <div style={{ display: "flex", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flex: "1 1 0", minWidth: 0, height: 32, border: "1px solid var(--fp-border)", borderRight: 0, background: "var(--fp-surface)", padding: "0 10px" }}>
          <Search size={13} color="#9BA3AE" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search Project by Name/ID or Search People by Name (at least 3 characters)…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={raiseInputKeyDown}
            style={{ flex: "1 1 0", minWidth: 0, border: 0, outline: "none", fontSize: 12, color: "var(--fp-ink-body)", background: "transparent" }}
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={!query || query.length < 3}
          style={{
            background: "var(--fp-surface)",
            border: "1px solid var(--fp-blue)",
            color: "var(--fp-blue)",
            fontSize: 12,
            fontWeight: 600,
            padding: "0 14px",
            height: 32,
            cursor: (!query || query.length < 3) ? "not-allowed" : "pointer",
            opacity: (!query || query.length < 3) ? 0.5 : 1,
          }}
        >
          Search
        </button>
      </div>

      {showSpinner && <SpinnerWithText text="Loading search results..." />}

      {!showSpinner && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* People section */}
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 9, marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--fp-ink)" }}>People</span>
              <span style={{ fontSize: 11.5, color: "var(--fp-muted)" }}>{peopleCount} results.</span>
            </div>

            {peopleCount === 0 ? (
              <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
                No users found. Please update your search query and re-try.
              </div>
            ) : (
              <>
              <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ ...thStyle, minWidth: 150 }}>Name</th>
                      <th style={{ ...thStyle, minWidth: 190 }}>Email</th>
                      <th style={{ ...thStyle, minWidth: 260 }}>ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {people.map((user, i) => (
                      <tr key={`people-${i}`}>
                        <td style={{ ...tdStyle, fontWeight: 500 }}>
                          <Link href={`/user/public-profile/${user.uuid}`}>{user.name}</Link>
                        </td>
                        <td style={{ ...tdStyle, fontSize: 11.5, color: "var(--fp-muted)" }}>{user.email}</td>
                        <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, color: "var(--fp-muted)", wordBreak: "break-all" }}>{user.uuid}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <Pagination
                itemsCount={peopleCount}
                pageSize={pageSize}
                currentPage={currentPeoplePage}
                onPageChange={handlePeoplePaginationClick}
              />
              </>
            )}
          </div>

          {/* Projects section */}
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 9, marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--fp-ink)" }}>Projects</span>
              <span style={{ fontSize: 11.5, color: "var(--fp-muted)" }}>{projectCount} results.</span>
            </div>

            {projectCount === 0 ? (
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
                      <th style={{ ...thStyle, minWidth: 100 }}>Expiration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project, i) => (
                      <tr key={`project-${i}`}>
                        <td style={{ ...tdStyle, fontWeight: 500 }}>
                          <Link href={`/projects/${project.uuid}`}>{project.name}</Link>
                        </td>
                        <td style={{ ...tdStyle, fontSize: 11.5, lineHeight: 1.5 }}>
                          {shortenStr(getTextfromHTML(project.description), 200)}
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
                        <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11, whiteSpace: "nowrap" }}>
                          {project.expires_on ? project.expires_on.split(" ")[0] : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <Pagination
                itemsCount={projectCount}
                pageSize={pageSize}
                currentPage={currentProjectPage}
                onPageChange={handleProjectPaginationClick}
              />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense>
      <SearchResults />
    </Suspense>
  );
}
