import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import SpinnerWithText from "../common/SpinnerWithText";
import Pagination from "../common/Pagination";
import { getCurrentUser } from "../../services/peopleService.js";
import { getProjects } from "../../services/projectService.js";
import { default as portalData } from "../../services/portalData.json";
import checkGlobalRoles from "@/lib/permissions/checkGlobalRoles";
import toLocaleTime from "../../utils/toLocaleTime";
import shortenStr from "../../utils/shortenStr";
import Multiselect from 'multiselect-react-dropdown';
import { toast } from "react-toastify";
import { LogIn, Search, HelpCircle } from "lucide-react";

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

function Projects() {
  const [projects, setProjects] = useState([]);
  const [projectsCount, setProjectsCount] = useState(0);
  const [pageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [projectType, setProjectType] = useState("myProjects");
  const [globalRoles, setGlobalRoles] = useState({
    isProjectAdmin: false,
    isFacilityOperator: false,
    isActiveUser: false,
    isJupterhubUser: false,
  });
  const [options] = useState([
    { name: "Software", id: 1 }, { name: "Hardware", id: 2 }, { name: "Networks", id: 3 },
    { name: "Computer systems organization", id: 4 }, { name: "Information systems", id: 5 },
    { name: "Security and privacy", id: 6 }, { name: "Human-centered computing", id: 7 }, { name: "Applied computing", id: 8 },
    { name: "Mathematics of computing", id: 9 }, { name: "Computing methodologies", id: 10 }, { name: "HPC", id: 11 }, { name: "RNE", id: 12 }
  ]);
  const [filterOption, setFilterOption] = useState("description");
  const [selectedList] = useState([]);
  const [showSpinner, setShowSpinner] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setShowSpinner(true);
      try {
        const { data: res1 } = await getCurrentUser();
        const user = res1.results[0];
        const { data: res2 } = await getProjects("myProjects", 0, pageSize);
        const count = res2.total;
        let loadedProjects = res2.results;

        loadedProjects = loadedProjects.map((p) => {
          p.created_time = toLocaleTime(p.created);
          return p;
        });

        setGlobalRoles(checkGlobalRoles(user));
        setProjects(loadedProjects);
        setProjectsCount(count);
        setShowSpinner(false);
      } catch (err) {
        setShowSpinner(false);
        toast.error("Failed to load projects. Please reload this page.");
      }
    };
    loadData();
  }, []);

  const generateCommunityFilterQuery = useCallback((list) => {
    const communities = [];
    for (const s of list) {
      if (s.name === "HPC" || s.name === "RNE") {
        communities.push(`Additional Communities:${s.name}`);
      } else {
        communities.push(s.name);
        if (portalData.communityMapping[s.name]) {
          for (const sub of portalData.communityMapping[s.name]) {
            communities.push(`${s.name}:${sub}`);
          }
        }
      }
    }
    return communities.toString();
  }, []);

  const reloadProjectsData = useCallback(async (overrides = {}) => {
    const effectivePage = overrides.currentPage !== undefined ? overrides.currentPage : currentPage;
    const effectiveFilterOption = overrides.filterOption !== undefined ? overrides.filterOption : filterOption;
    const effectiveSearchQuery = overrides.searchQuery !== undefined ? overrides.searchQuery : searchQuery;
    const effectiveProjectType = overrides.projectType !== undefined ? overrides.projectType : projectType;
    const effectiveSelectedList = overrides.selectedList;

    const offset = (effectivePage - 1) * pageSize;
    if (effectiveFilterOption === "description") {
      try {
        const { data } = await getProjects(effectiveProjectType, offset, pageSize, effectiveSearchQuery, "description");
        setProjects(data.results);
        setProjectsCount(data.total);
      } catch (err) {
        toast.error("Failed to load projects. Please re-try.");
      }
    } else if (effectiveFilterOption === "community") {
      try {
        const communityQuery = effectiveSelectedList && generateCommunityFilterQuery(effectiveSelectedList);
        const { data } = await getProjects(effectiveProjectType, offset, pageSize, communityQuery, "communities");
        setProjects(data.results);
        setProjectsCount(data.total);
      } catch (err) {
        toast.error("Failed to load projects. Please re-try.");
      }
    } else {
      try {
        const { data } = await getProjects(effectiveProjectType, offset, pageSize);
        setProjects(data.results);
        setProjectsCount(data.total);
      } catch (err) {
        toast.error("Failed to load projects. Please re-try.");
      }
    }
  }, [currentPage, filterOption, searchQuery, projectType, pageSize, generateCommunityFilterQuery]);

  const handleInputChange = (e) => {
    if (searchQuery !== "" && e.target.value === "") {
      setCurrentPage(1);
      setSearchQuery("");
      reloadProjectsData({ currentPage: 1, searchQuery: "" });
    } else {
      setSearchQuery(e.target.value);
    }
  };

  const onSelect = (list) => {
    reloadProjectsData({ selectedList: list });
  };

  const onRemove = (list) => {
    reloadProjectsData({ selectedList: list });
  };

  const handlePaginationClick = (page, pagesCount) => {
    let newPage;
    if (page === -1 && currentPage > 1) {
      newPage = currentPage - 1;
    } else if (page === -2 && currentPage < pagesCount) {
      newPage = currentPage + 1;
    } else {
      newPage = page;
    }
    setCurrentPage(newPage);
    reloadProjectsData({ currentPage: newPage });
  };

  const handleProjectTypeChange = (value) => {
    setProjectType(value);
    setCurrentPage(1);
    reloadProjectsData({ currentPage: 1, projectType: value, selectedList: [] });
  };

  const handleProjectsSearch = () => {
    setCurrentPage(1);
    reloadProjectsData({ currentPage: 1 });
  };

  const raiseInputKeyDown = (e) => {
    if (e.key === "Enter" && e.target.value) {
      handleProjectsSearch();
    }
  };

  const handleChangeFilter = (option) => {
    setFilterOption(option);
    setSearchQuery("");
    reloadProjectsData({ filterOption: option, searchQuery: "" });
  };

  const isMyProjects = projectType === "myProjects";
  const isAllProjects = projectType === "allProjects";

  return (
    <div>
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h1 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>Projects</h1>
          <a
            href={portalData.learnArticles.guideToProjectPermissions}
            target="_blank"
            rel="noreferrer"
            style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--fp-blue)", textDecoration: "none" }}
          >
            <HelpCircle size={14} />
            User Guide
          </a>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <a
            href={portalData.jiraLinks.projectLeadRequest}
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
              fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
              textDecoration: "none", whiteSpace: "nowrap",
            }}
          >
            <LogIn size={14} />
            Request a New Project
          </a>
          {(globalRoles.isFacilityOperator || globalRoles.isProjectAdmin) && (
            <Link
              href="/projects/new"
              style={{
                display: "inline-flex", alignItems: "center",
                border: "1px solid var(--fp-blue)", color: "#fff", background: "#1A73B5",
                fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
                textDecoration: "none", whiteSpace: "nowrap",
              }}
            >
              Create Project
            </Link>
          )}
        </div>
      </div>

      {/* Search bar */}
      {isMyProjects && (
        <div style={{ display: "flex", marginBottom: 12 }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 6, flex: "1 1 0", minWidth: 0,
            height: 32, border: "1px solid var(--fp-border)", borderRight: 0, background: "var(--fp-surface)", padding: "0 10px",
          }}>
            <Search size={13} color="#9BA3AE" strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Search by Project Name (at least 3 letters) or Project UUID..."
              value={searchQuery}
              onChange={handleInputChange}
              onKeyDown={raiseInputKeyDown}
              style={{ flex: "1 1 0", minWidth: 0, border: 0, outline: "none", fontSize: 12, color: "var(--fp-ink-body)", background: "transparent" }}
            />
          </div>
          <button
            type="button"
            onClick={handleProjectsSearch}
            style={{
              background: "var(--fp-surface)", border: "1px solid var(--fp-blue)", color: "var(--fp-blue)",
              fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32, cursor: "pointer",
            }}
          >
            Search
          </button>
        </div>
      )}

      {isAllProjects && (
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {/* Filter type selector */}
          <div style={{ position: "relative" }}>
            <select
              value={filterOption}
              onChange={(e) => handleChangeFilter(e.target.value)}
              style={{
                height: 32, border: "1px solid var(--fp-border)", background: "var(--fp-surface-alt)",
                fontSize: 12, color: "var(--fp-ink-body)", padding: "0 28px 0 10px", cursor: "pointer",
                appearance: "none", WebkitAppearance: "none",
              }}
            >
              <option value="description">Description</option>
              <option value="community">Community</option>
            </select>
            <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", fontSize: 10, color: "var(--fp-faint)" }}>&#9660;</span>
          </div>

          {filterOption === "description" && (
            <div style={{ display: "flex", flex: "1 1 0", minWidth: 0 }}>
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
                onClick={handleProjectsSearch}
                style={{
                  background: "var(--fp-surface)", border: "1px solid var(--fp-blue)", color: "var(--fp-blue)",
                  fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32, cursor: "pointer",
                }}
              >
                Search
              </button>
            </div>
          )}

          {filterOption === "community" && (
            <div style={{ flex: "1 1 0", minWidth: 0 }} className="compact-multiselect">
              <Multiselect
                options={options}
                selectedValues={selectedList}
                onSelect={onSelect}
                onRemove={onRemove}
                displayValue="name"
                showCheckbox={true}
                placeholder={"Filter by community"}
                avoidHighlightFirstOption={true}
                hideSelectedList={true}
                style={{
                  searchBox: { minHeight: 30, height: 32, border: "1px solid var(--fp-border)", borderRadius: 0, padding: "0 10px", fontSize: 12 },
                  inputField: { margin: 0, padding: 0, fontSize: 12 },
                  chips: { fontSize: 11 },
                  optionContainer: { fontSize: 12, borderRadius: 0 },
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Radio buttons + results count */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", gap: 16 }}>
          {[
            { label: "My Projects", value: "myProjects" },
            { label: "All Projects", value: "allProjects" },
          ].map((opt) => (
            <label
              key={opt.value}
              style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--fp-ink-body)", cursor: "pointer" }}
              onClick={() => handleProjectTypeChange(opt.value)}
            >
              <input
                type="radio"
                name="projectType"
                value={opt.value}
                checked={projectType === opt.value}
                onChange={() => null}
                style={{ accentColor: "#1A73B5" }}
              />
              {opt.label}
            </label>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {isAllProjects && filterOption === "community" && (
            <a
              href={portalData.learnArticles.guideToCommunityList}
              target="_blank"
              rel="noreferrer"
              style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--fp-blue)", textDecoration: "none" }}
            >
              <HelpCircle size={14} />
              Community List
            </a>
          )}
          <span style={{ fontSize: 12, color: "var(--fp-muted)" }}>{projectsCount} results.</span>
        </div>
      </div>

      {showSpinner && <SpinnerWithText text={"Loading projects..."} />}

      {/* Empty state for My Projects */}
      {!showSpinner && projectsCount === 0 && isMyProjects && (
        <div style={{ border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "14px 16px", fontSize: 12, color: "var(--fp-status-warning-fg)", lineHeight: 1.6 }}>
          <p style={{ margin: "0 0 6px", fontWeight: 600 }}>We could not find your project:</p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              If you meet the <a href={portalData.learnArticles.guideToProjectLeadPolicy} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>FABRIC Project Lead Policy</a>, please submit a request for a new project via the <Link href="/experiments/projects" style={{ color: "var(--fp-blue)" }}>Experiment page</Link>.
            </li>
            <li>
              If you are a <a href={portalData.learnArticles.guideToProjectRoles} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>student or other contributor</a>, please ask your project owner to add you to a project.
            </li>
          </ul>
        </div>
      )}

      {/* Projects table */}
      {!showSpinner && (projectsCount > 0 || isAllProjects) && (
        <>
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
                    <th style={{ ...thStyle, minWidth: 100 }}>Expiration</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project, i) => (
                    <tr key={project.uuid || i}>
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
              itemsCount={projectsCount}
              pageSize={pageSize}
              currentPage={currentPage}
              onPageChange={handlePaginationClick}
            />
            </>
          )}
        </>
      )}
    </div>
  );
}

export default Projects;
