import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Pagination from "../common/Pagination";
import SpinnerWithText from "../../components/common/SpinnerWithText";
import { getProjects } from "../../services/projectService.js";
import { autoCreateTokens } from "../../utils/manageTokens";
import { getSlices } from "../../services/sliceService.js";
import { toast } from "react-toastify";
import checkPortalType from "@/lib/permissions/checkPortalType";
import { default as portalData } from "../../services/portalData.json";
import { AlertTriangle, LogIn, Search } from "lucide-react";
import paginate from "../../utils/paginate";
import CopyButton from "../common/CopyButton";
import utcToLocalTimeParser from "../../utils/utcToLocalTimeParser.js";

const DEAD_STATES = ["Dead", "Closing"];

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

function Slices(props) {
  const jupyterLinkMap = {
    "alpha": portalData.jupyterHubLinks.alpha,
    "beta": portalData.jupyterHubLinks.beta,
    "production": portalData.jupyterHubLinks.production
  };

  const [allSlices, setAllSlices] = useState([]);
  const [hasProject, setHasProject] = useState(true);
  const [includeDeadSlices, setIncludeDeadSlices] = useState(false);
  const [pageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSpinner, setShowSpinner] = useState(false);
  const [spinnerText, setSpinnerText] = useState("");
  const [showAllSlices, setShowAllSlices] = useState(false);
  const [checkedAllSlices, setCheckedAllSlices] = useState(false);

  const isProjectPage = () => window.location.href.includes("/projects");

  const filteredSlices = useMemo(() => {
    let result = allSlices;
    if (!includeDeadSlices) {
      result = result.filter(s => !DEAD_STATES.includes(s.state));
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(s => s.name.toLowerCase().includes(q));
    }
    return result;
  }, [allSlices, includeDeadSlices, searchQuery]);

  const slicesCount = filteredSlices.length;
  const slices = paginate(filteredSlices, currentPage, pageSize);
  const hasAnySlices = allSlices.length > 0;

  const fetchSlices = async (showAll) => {
    let res;
    if (isProjectPage()) {
      const { data } = await getSlices("projectSlices", !showAll);
      res = data;
    } else {
      const { data } = await getSlices("allSlices", true);
      res = data;
    }
    setAllSlices(res.data || []);
  };

  useEffect(() => {
    const loadData = async () => {
      setShowSpinner(true);
      setSpinnerText("Loading slices...");
      try {
        if (isProjectPage()) {
          await autoCreateTokens(props.projectId);
          await fetchSlices(false);
        } else {
          const { data: projectRes } = await getProjects("myProjects", 0, 1);
          if (projectRes.results.length === 0) {
            setHasProject(false);
          } else {
            await autoCreateTokens("all");
            await fetchSlices(false);
          }
        }
      } catch (err) {
        const hasApiErrors = err.response?.data?.errors?.length > 0;
        if (!hasApiErrors) {
          toast.error("Failed to get slices. Please re-login and try again.");
        }
      } finally {
        setShowSpinner(false);
        setSpinnerText("");
      }
    };
    loadData();
  }, []);

  const handlePageChange = (page, pagesCount) => {
    let newPage;
    if (page === -1 && currentPage > 1) {
      newPage = currentPage - 1;
    } else if (page === -2 && currentPage < pagesCount) {
      newPage = currentPage + 1;
    } else {
      newPage = page;
    }
    setCurrentPage(newPage);
  };

  const handleSearch = () => {
    setCurrentPage(1);
  };

  const handleInputChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleIncludeDeadSlices = () => {
    setIncludeDeadSlices(v => !v);
    setCurrentPage(1);
  };

  const handleShowAllSlices = async () => {
    const newValue = !showAllSlices;
    setShowAllSlices(newValue);
    setCheckedAllSlices(newValue);
    setCurrentPage(1);
    try {
      await fetchSlices(newValue);
    } catch (err) {
      const hasApiErrors = err.response?.data?.errors?.length > 0;
      if (!hasApiErrors) {
        toast.error("Failed to load slices. Please try again.");
      }
    }
  };

  const isFromProjects = props.parent === "Projects";
  const showOwnerColumn = showAllSlices && isFromProjects;
  const showProjectColumn = !isFromProjects;

  return (
    <div className={props.styleProp}>
      <h1 style={{ margin: "0 0 12px", fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>Slices</h1>

      {isFromProjects && props.isProjectExpired && (
        <div style={{ border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "10px 14px", fontSize: 12, color: "var(--fp-status-warning-fg)", display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <AlertTriangle size={14} />
          This project is expired and no operations are allowed. Please renew the project if you need to create a slice.
        </div>
      )}

      {props.parent === "Experiments" && (
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "10px 14px", fontSize: 12, color: "var(--fp-ink)", marginBottom: 12 }}>
          To create a slice in the portal, please select a project first from{" "}
          <Link href="/experiments/projects" onClick={() => props.handleChange(0)} style={{ color: "var(--fp-blue)" }}>
            <LogIn size={14} style={{ verticalAlign: "middle", marginRight: 2 }} /> Projects &amp; Slices
          </Link>.
        </div>
      )}

      {props.parent === "UserProfile" && (
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "10px 14px", fontSize: 12, color: "var(--fp-ink)", marginBottom: 12 }}>
          To create a slice in the portal, please select a project first from{" "}
          <Link href="/experiments/projects" style={{ color: "var(--fp-blue)" }}>
            <LogIn size={14} style={{ verticalAlign: "middle", marginRight: 2 }} /> Projects &amp; Slices
          </Link>.
        </div>
      )}

      {showSpinner && <SpinnerWithText text={spinnerText} />}

      {!showSpinner && !hasProject && (
        <div style={{ border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "14px 16px", fontSize: 12, color: "var(--fp-status-warning-fg)", lineHeight: 1.6 }}>
          <p style={{ margin: "0 0 6px", fontWeight: 600 }}>To generate the necessary tokens for accessing slices, you have to be in a project first:</p>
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

      {!showSpinner && hasProject && !hasAnySlices && isFromProjects && !props.isProjectExpired && (
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <Link
              href={`/experiments/new-slice/${props.projectId}`}
              style={{
                display: "inline-flex", alignItems: "center",
                border: "1px solid var(--fp-blue)", color: "#fff", background: "#1A73B5",
                fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
                textDecoration: "none", whiteSpace: "nowrap",
              }}
            >
              Create Slice in Portal
            </Link>
            <a
              href={jupyterLinkMap[checkPortalType(window.location.href)]}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-flex", alignItems: "center",
                border: "1px solid var(--fp-blue)", color: "#fff", background: "#1A73B5",
                fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
                textDecoration: "none", whiteSpace: "nowrap",
              }}
            >
              Create Slice in JupyterHub
            </a>
            <a
              href="https://loomai.fabric-testbed.net/hub/login"
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                border: "1px solid #F5C518", color: "#fff", background: "#F5C518",
                fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
                textDecoration: "none", whiteSpace: "nowrap",
              }}
            >
              ✦ Create Slice in LoomAI
            </a>
            <button
              onClick={handleShowAllSlices}
              disabled={checkedAllSlices}
              style={{
                border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
                fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
                cursor: checkedAllSlices ? "not-allowed" : "pointer",
                opacity: checkedAllSlices ? 0.5 : 1,
              }}
            >
              View All Project Slices
            </button>
          </div>
          {checkedAllSlices && (
            <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "10px 14px", fontSize: 12, color: "var(--fp-ink)", marginBottom: 12 }}>
              No slices found in this project from any project member.
            </div>
          )}
          <div style={{ border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "14px 16px", fontSize: 12, color: "var(--fp-status-warning-fg)", lineHeight: 1.6 }}>
            <p style={{ margin: "0 0 6px", fontWeight: 600 }}>
              You have no slices in this project. Please create slices in Portal or{" "}
              <a href={jupyterLinkMap[checkPortalType(window.location.href)]} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>JupyterHub</a> first.
            </p>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li><a href={portalData.learnArticles.guideToSliceBuilder} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Portal Slice Builder User Guide</a></li>
              <li><a href={portalData.learnArticles.guideToStartExperiment} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Start Your First Experiment</a></li>
              <li><a href={portalData.learnArticles.guideToInstallPythonAPI} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Install the FABRIC Python API</a></li>
              <li><a href={portalData.learnArticles.guideToSliceManager} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Slice Manager</a></li>
              <li><a href={portalData.learnArticles.guideToSliceEditor} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Slice Editor</a></li>
            </ul>
          </div>
        </div>
      )}

      {!showSpinner && hasProject && !hasAnySlices && !isFromProjects && (
        <div style={{ border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "14px 16px", fontSize: 12, color: "var(--fp-status-warning-fg)", lineHeight: 1.6 }}>
          <p style={{ margin: "0 0 6px", fontWeight: 600 }}>
            We couldn&apos;t find any slices belonging to you. Please create slices in Portal or{" "}
            <a href={jupyterLinkMap[checkPortalType(window.location.href)]} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>JupyterHub</a> first.
          </p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li><a href={portalData.learnArticles.guideToSliceBuilder} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Portal Slice Builder User Guide</a></li>
            <li><a href={portalData.learnArticles.guideToStartExperiment} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Start Your First Experiment</a></li>
            <li><a href={portalData.learnArticles.guideToInstallPythonAPI} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Install the FABRIC Python API</a></li>
            <li><a href={portalData.learnArticles.guideToSliceManager} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Slice Manager</a></li>
            <li><a href={portalData.learnArticles.guideToSliceEditor} target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)" }}>Slice Editor</a></li>
          </ul>
        </div>
      )}

      {!showSpinner && hasProject && hasAnySlices && (
        <div>
          {/* Search + actions */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 10 }}>
            <div style={{ display: "flex", flex: "1 1 0", minWidth: 200 }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 6, flex: "1 1 0", minWidth: 0,
                height: 32, border: "1px solid var(--fp-border)", borderRight: 0, background: "var(--fp-surface)", padding: "0 10px",
              }}>
                <Search size={13} color="#9BA3AE" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Search slices by name..."
                  value={searchQuery}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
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
            {isFromProjects && !props.isProjectExpired && (
              <>
                <Link
                  href={`/experiments/new-slice/${props.projectId}`}
                  style={{
                    display: "inline-flex", alignItems: "center",
                    border: "1px solid var(--fp-blue)", color: "#fff", background: "#1A73B5",
                    fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
                    textDecoration: "none", whiteSpace: "nowrap",
                  }}
                >
                  Create Slice
                </Link>
                <a
                  href="https://loomai.fabric-testbed.net/hub/login"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    border: "1px solid #F5C518", color: "#fff", background: "#F5C518",
                    fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
                    textDecoration: "none", whiteSpace: "nowrap",
                  }}
                >
                  ✦ Create Slice in LoomAI
                </a>
              </>
            )}
          </div>

          {/* Filters + count */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 8 }}>
            <span style={{ fontSize: 12, color: "var(--fp-muted)" }}>Showing {slicesCount} slices.</span>
            <div style={{ display: "flex", gap: 14 }}>
              {isFromProjects && (
                <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--fp-ink-body)", cursor: "pointer" }}>
                  <input type="checkbox" checked={showAllSlices} onChange={handleShowAllSlices} style={{ accentColor: "#1A73B5" }} />
                  Show All Project Slices
                </label>
              )}
              <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--fp-ink-body)", cursor: "pointer" }}>
                <input type="checkbox" checked={includeDeadSlices} onChange={handleIncludeDeadSlices} style={{ accentColor: "#1A73B5" }} />
                Include Dead / Closing Slices
              </label>
            </div>
          </div>

          {/* Slices table */}
          <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ ...thStyle, minWidth: 160 }}>Slice Name</th>
                  <th style={{ ...thStyle, minWidth: 100 }}>Slice State</th>
                  <th style={{ ...thStyle, minWidth: 140 }}>Lease End</th>
                  {showProjectColumn && <th style={{ ...thStyle, minWidth: 140 }}>Project</th>}
                  {showOwnerColumn && <th style={{ ...thStyle, minWidth: 140 }}>Owner</th>}
                  <th style={{ ...thStyle, minWidth: 100 }}>ID</th>
                </tr>
              </thead>
              <tbody>
                {slices.map((slice, i) => (
                  <tr key={slice.slice_id || i}>
                    <td style={{ ...tdStyle, fontWeight: 500 }}>
                      {showOwnerColumn
                        ? <span>{slice.name}</span>
                        : <Link href={`/experiments/slices/${slice.slice_id}/${slice.project_id}`}>{slice.name}</Link>
                      }
                    </td>
                    <td style={tdStyle}>{slice.state}</td>
                    <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11, whiteSpace: "nowrap" }}>
                      {utcToLocalTimeParser(slice.lease_end_time)}
                    </td>
                    {showProjectColumn && (
                      <td style={{ ...tdStyle, fontWeight: 500 }}>
                        <Link href={`/projects/${slice.project_id}`}>{slice.project_name}</Link>
                      </td>
                    )}
                    {showOwnerColumn && (
                      <td style={{ ...tdStyle, fontWeight: 500 }}>
                        <Link href={`/user/public-profile/${slice.owner_user_id}`}>{slice.owner_email}</Link>
                      </td>
                    )}
                    <td style={tdStyle}>
                      <CopyButton
                        id={slice.slice_id}
                        showCopiedValue={true}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <Pagination
            itemsCount={slicesCount}
            pageSize={pageSize}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

export default Slices;
