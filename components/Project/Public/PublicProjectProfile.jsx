import React, { useState, useEffect } from "react";
import { getProjectById } from "../../../services/projectService";
import { getPublicationsByProject } from "../../../services/publicationService";
import { toast } from "react-toastify";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import safeParse from "@/utils/safeHtml";
import { LogIn, ArrowLeft, ArrowUpDown } from "lucide-react";
import SpinnerWithText from "../../common/SpinnerWithText";

function PublicProjectProfile() {
  const router = useRouter();
  const params = useParams();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [publications, setPublications] = useState([]);
  const [sortField, setSortField] = useState("title");
  const [sortOrder, setSortOrder] = useState("asc");

  const parseFundingStr = (funding) => {
    if (funding.agency === "Other") {
      return `${funding.agency_other} ${funding.award_number ? `| ${funding.award_number}` : ""} ${funding.award_amount ? `| $${Number(funding.award_amount).toLocaleString()}` : ""}`;
    } else if (funding.agency === "NSF") {
      return `${funding.agency} | ${funding.directorate || ""} | ${funding.award_number || ""} | $${Number(funding.award_amount || 0).toLocaleString()}`;
    }
    return `${funding.agency} ${funding.award_number ? `| ${funding.award_number}` : ""} ${funding.award_amount ? `| $${Number(funding.award_amount).toLocaleString()}` : ""}`;
  };

  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const projectId = params.id;
        const { data } = await getProjectById(projectId);
        const proj = data.results[0];
        setProject(proj);

        // Fetch publications
        try {
          const { data: pubData } = await getPublicationsByProject(proj.uuid);
          setPublications(pubData.results || []);
        } catch {
          // Non-critical
        }
      } catch (err) {
        toast.error("Failed to load project.");
        if (err.response && err.response.status === 404) {
          router.push("/about/not-found");
        }
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const getFieldValue = (pub, field) => {
    if (field === "authors") {
      return (pub.authors || []).map(a => a.author_name || a.display_name).join(", ").toLowerCase();
    }
    return (pub[field] || "").toString().toLowerCase();
  };

  const sortedPublications = [...publications].sort((a, b) => {
    const aVal = getFieldValue(a, sortField);
    const bVal = getFieldValue(b, sortField);
    return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "30vh" }}>
        <SpinnerWithText text="Loading project..." />
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="pub-project fade-in">
      {/* Breadcrumb */}
      <div className="pub-project-breadcrumb">
        <Link href="/experiments/projects">Public projects</Link>
        <span>/</span>
        <span>{project.name}</span>
      </div>

      {/* Header row */}
      <div className="pub-project-header">
        <h1>{project.name}</h1>
        <div className="pub-project-actions">
          <a href="/login" className="pp-banner-signin">
            <LogIn size={14} /> Log in
          </a>
          <Link href="/experiments/projects" className="pub-project-back">
            <ArrowLeft size={14} /> Back to Project List
          </Link>
        </div>
      </div>

      {/* Project Details card */}
      <div className="dash-section-card" style={{ maxWidth: 820 }}>
        <div className="dash-section-header">
          <span className="dash-section-title">PROJECT DETAILS</span>
        </div>
        <div className="pub-project-body">
          <h3 className="pub-project-label">Description</h3>
          <div className="pub-project-text">
            {project.description ? safeParse(project.description) : <span className="pub-project-empty">No description.</span>}
          </div>

          <h3 className="pub-project-label">Funding Information</h3>
          <div className="pub-project-text">
            {project.project_funding && project.project_funding.length > 0 ? (
              <ul className="pub-project-funding">
                {project.project_funding.map((funding, i) => (
                  <li key={i}>{parseFundingStr(funding)}</li>
                ))}
              </ul>
            ) : (
              <span className="pub-project-empty">No funding information.</span>
            )}
          </div>

          <h3 className="pub-project-label">Community</h3>
          <div className="pub-project-text">
            {project.communities && project.communities.length > 0 ? (
              <div className="pub-project-tags">
                {project.communities.map((c, i) => (
                  <span key={i} className="pp-tag">{c}</span>
                ))}
              </div>
            ) : (
              <span className="pub-project-empty">No community tags.</span>
            )}
          </div>

          <h3 className="pub-project-label">Project Type</h3>
          <div className="pub-project-text">
            {capitalizeFirstLetter(project.project_type)}
          </div>

          <h3 className="pub-project-label">Publications <span style={{ fontWeight: 400, fontSize: 11, color: "var(--fp-faint)" }}>({publications.length})</span></h3>
          <div className="pub-project-text">
            {publications.length > 0 ? (
              <div className="pp-table" style={{ border: "1px solid var(--fp-border)", marginTop: 6 }}>
                <div className="pp-pub-header">
                  <span className="pp-pub-col-title" onClick={() => handleSort("title")}>
                    TITLE <ArrowUpDown size={10} />
                  </span>
                  <span className="pp-pub-col-year" onClick={() => handleSort("year")}>
                    YEAR <ArrowUpDown size={10} />
                  </span>
                  <span className="pp-pub-col-authors" onClick={() => handleSort("authors")}>
                    RESEARCHERS <ArrowUpDown size={10} />
                  </span>
                  <span className="pp-pub-col-venue" onClick={() => handleSort("venue")}>
                    VENUE <ArrowUpDown size={10} />
                  </span>
                </div>
                {sortedPublications.map((pub, idx) => (
                  <div key={pub.uuid || idx} className="pp-pub-row">
                    <span className="pp-pub-col-title">
                      {pub.link ? (
                        <a href={pub.link} target="_blank" rel="noopener noreferrer">{pub.title}</a>
                      ) : pub.title}
                    </span>
                    <span className="pp-pub-col-year font-mono">{pub.year}</span>
                    <span className="pp-pub-col-authors">
                      {(pub.authors || []).map(a => a.author_name || a.display_name).join(", ")}
                    </span>
                    <span className="pp-pub-col-venue">{pub.venue}</span>
                  </div>
                ))}
              </div>
            ) : (
              <span className="pub-project-empty">No publications associated with this project.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PublicProjectProfile;
