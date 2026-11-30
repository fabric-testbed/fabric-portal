import React, { useState, useEffect, useCallback } from "react";
import SpinnerWithText from "../common/SpinnerWithText.jsx";
import Pagination from "../common/Pagination.jsx";
import { toast } from "react-toastify";
import { Eye, Download, Copy, Clock } from 'lucide-react';
import { getArtifacts, getArtifactsByUserID, getArtifactsByProject } from "../../services/artifactService.js";
import toLocaleTime from "../../utils/toLocaleTime.js";
import { ARTIFACT_MANAGER_APP_URL } from "@/lib/api/config";

function ArtifactListPage({ parent, user, projectId }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSpinner, setShowSpinner] = useState(false);
  const [artifactsCount, setArtifactsCount] = useState(0);
  const [artifacts, setArtifacts] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      setShowSpinner(true);
      if (parent === "UserProfile" && !user) {
        setShowSpinner(false);
        return;
      }
      try {
        let data;
        switch (parent) {
          case "UserProfile": {
            ({ data } = await getArtifactsByUserID(user.uuid));
            break;
          }
          case "Projects": {
            ({ data } = await getArtifactsByProject(projectId));
            break;
          }
          default:
            ({ data } = await getArtifacts());
            break;
        }
        setArtifacts(data.results);
        setArtifactsCount(data.count);
        setShowSpinner(false);
      } catch (error) {
        setShowSpinner(false);
        const hasApiErrors = error.response?.data?.errors?.length > 0;
        if (!hasApiErrors) {
          toast.error("Failed to fetch artifacts. Please check your connection and try again.");
        }
      }
    };
    loadData();
  }, [user]);

  const reloadArtifactsData = useCallback(async (overrides = {}) => {
    const effectivePage = overrides.currentPage !== undefined ? overrides.currentPage : currentPage;
    const effectiveSearchQuery = overrides.searchQuery !== undefined ? overrides.searchQuery : searchQuery;
    try {
      let data;
      switch (parent) {
        case "UserProfile": {
          ({ data } = await getArtifactsByUserID(user.uuid, effectivePage));
          break;
        }
        case "Projects": {
          ({ data } = await getArtifactsByProject(projectId, effectivePage));
          break;
        }
        default:
          ({ data } = await getArtifacts(effectivePage, effectiveSearchQuery));
          break;
      }
      setArtifacts(data.results);
      setArtifactsCount(data.count);
    } catch (err) {
      const hasApiErrors = err.response?.data?.errors?.length > 0;
      if (!hasApiErrors) {
        toast.error("Failed to load artifacts. Please check your connection and try again.");
      }
    }
  }, [currentPage, searchQuery, parent, user, projectId]);

  const handleInputChange = (e) => {
    if (searchQuery !== "" && e.target.value === "") {
      setCurrentPage(1);
      setSearchQuery("");
      reloadArtifactsData({ currentPage: 1, searchQuery: "" });
    } else {
      setSearchQuery(e.target.value);
    }
  };

  const handlePaginationClick = (page, pagesCount) => {
    let newPage;
    if(page === -1 && currentPage > 1) {
      newPage = currentPage - 1;
    } else if (page === -2 && currentPage < pagesCount) {
      newPage = currentPage + 1;
    } else {
      newPage = page;
    }
    setCurrentPage(newPage);
    reloadArtifactsData({ currentPage: newPage });
  };

  const handleArtifactsSearch = () => {
    setCurrentPage(1);
    reloadArtifactsData({ currentPage: 1 });
  };

  const raiseInputKeyDown = (e) => {
    const val = e.target.value;
    if ((e.key === "Enter") && val) {
     handleArtifactsSearch();
    }
  };

  const artifactLinkPrefix = ARTIFACT_MANAGER_APP_URL
    ? `${ARTIFACT_MANAGER_APP_URL}/artifacts`
    : null;

  const showSearch = ["Experiments", "PublicExperiments"].includes(parent);

  return (
    <div>
      {
        ["UserProfile", "PublicExperiments"].includes(parent) && <h1>Artifacts</h1>
      }

      {/* Search bar */}
      {showSearch && (
        <div style={{ display: "flex", gap: 0, marginBottom: 8 }}>
          <input
            type="text"
            placeholder="Search artifacts by title, tag, or project name…"
            value={searchQuery}
            onChange={handleInputChange}
            onKeyDown={raiseInputKeyDown}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              height: 32,
              border: "1px solid var(--fp-border)",
              borderRight: 0,
              background: "var(--fp-surface)",
              fontSize: 12.5,
              color: "var(--fp-ink-body)",
              padding: "0 11px",
              outline: "none",
            }}
          />
          <button
            type="button"
            onClick={handleArtifactsSearch}
            style={{
              background: "var(--fp-surface)",
              border: "1px solid var(--fp-blue)",
              color: "var(--fp-blue)",
              fontSize: 12,
              fontWeight: 600,
              padding: "0 16px",
              height: 32,
              cursor: "pointer",
            }}
          >
            Search
          </button>
        </div>
      )}

      {showSpinner && <SpinnerWithText text={"Loading artifacts..."} />}

      {!showSpinner && artifacts.length === 0 && (
        <div style={{
          border: "1px solid var(--fp-blue-tint-border)",
          background: "var(--fp-blue-tint-fill)",
          padding: "11px 14px",
          fontSize: 12,
          color: "var(--fp-ink)",
        }}>
          No artifacts found.
        </div>
      )}

      {!showSpinner && artifacts.length > 0 && (
        <div>
          {/* Results count */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8, fontSize: 11.5, color: "var(--fp-muted)" }}>
            {artifactsCount} results.
          </div>

          {/* Artifact rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {artifacts.map((item, idx) => (
              <article
                key={idx}
                style={{
                  border: "1px solid var(--fp-border)",
                  background: "var(--fp-surface)",
                  padding: "12px 14px",
                }}
              >
                <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  {/* Left: title + description */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <a
                      href={artifactLinkPrefix ? `${artifactLinkPrefix}/${item.uuid}` : undefined}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: 13.5, fontWeight: 600, color: "var(--fp-blue)", textDecoration: "none" }}
                      title={`View artifact ${item.title} details`}
                    >
                      {item.title}
                    </a>
                    <p style={{ margin: "5px 0 0", fontSize: 12, color: "var(--fp-ink-body)", lineHeight: 1.5 }}>
                      {item.description_short}
                    </p>
                  </div>

                  {/* Right: tags */}
                  {item.tags && item.tags.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, justifyContent: "flex-end", flex: "0 1 260px" }}>
                      {item.tags.map((tag, i) => (
                        <span
                          key={i}
                          style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            color: "#fff",
                            background: "#2196C9",
                            padding: "3px 7px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Stats row */}
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 9, fontSize: 11, color: "var(--fp-muted)" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <Eye size={13} color="#9BA3AE" strokeWidth={1.5} />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{item.artifact_views}</span>
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <Download size={13} color="#9BA3AE" strokeWidth={1.5} />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{item.artifact_downloads_active} ({item.artifact_downloads_retired})</span>
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <Copy size={13} color="#9BA3AE" strokeWidth={1.5} />
                  </span>
                  <span>Modified at: {toLocaleTime(item.modified)}</span>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            itemsCount={artifactsCount}
            pageSize={20}
            currentPage={currentPage}
            onPageChange={handlePaginationClick}
          />
        </div>
      )}
    </div>
  );
}

export default ArtifactListPage;
