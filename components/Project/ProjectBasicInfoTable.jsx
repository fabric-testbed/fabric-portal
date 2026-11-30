import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { getFundingAgencies, getFundingDirectorates } from "../../services/projectService";
import { toast } from "react-toastify";
import { default as portalData } from "../../services/portalData.json";

const subLabelStyle = { fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fp-faint)", marginBottom: 5 };
const smallLabelStyle = { display: "block", fontSize: 10.5, fontWeight: 600, color: "var(--fp-muted)", marginBottom: 4 };
const smallSelectStyle = { width: "100%", height: 29, border: "1px solid var(--fp-border)", background: "var(--fp-surface)", fontSize: 11.5, color: "var(--fp-ink-body)", padding: "0 6px" };
const smallInputStyle = { width: "100%", height: 29, border: "1px solid var(--fp-border)", background: "var(--fp-surface)", fontSize: 11.5, color: "var(--fp-ink-body)", padding: "0 8px", outline: "none" };

const parseFundingStr = (funding) => {
  if (funding.agency === "Other") {
    return `${funding.agency_other} ${funding.award_number ? `| ${funding.award_number}` : ""} ${funding.award_amount ? `| ${funding.award_amount}` : ""}`;
  } else if (funding.agency === "NSF") {
    return `${funding.agency} ${funding.directorate ? `| ${funding.directorate}` : ""} ${funding.award_number ? `| ${funding.award_number}` : ""} ${funding.award_amount ? `| ${funding.award_amount}` : ""}`;
  } else {
    return `${funding.agency} ${funding.award_number ? `| ${funding.award_number}` : ""} ${funding.award_amount ? `| ${funding.award_amount}` : ""}`;
  }
};

const ProjectBasicInfoTable = ({ projectFunding, communities, topics, canUpdate, editMode,
  onFundingUpdate, onCommunityUpdate, onTagChange }) => {

  const [agencyOptions, setAgencyOptions] = useState([]);
  const [directorateOptions, setDirectorateOptions] = useState([]);
  const [agency, setAgency] = useState("");
  const [directorate, setDirectorate] = useState("");
  const [awardNumber, setAwardNumber] = useState("");
  const [awardAmount, setAwardAmount] = useState("");
  const [agencyOther, setAgencyOther] = useState("");

  const [domainOptions] = useState(portalData.communityOptions);
  const [subdomainsMapping] = useState(portalData.communityMapping);
  const [subdomainOptions, setSubdomainOptions] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState("");
  const [selectedSubdomain, setSelectedSubdomain] = useState("");

  const [topicInput, setTopicInput] = useState("");

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const { data: res1 } = await getFundingAgencies();
        const { data: res2 } = await getFundingDirectorates();
        setAgencyOptions(res1.results);
        setDirectorateOptions(res2.results);
      } catch (err) {
        toast.error("Failed to load funding options.");
      }
    };
    loadOptions();
  }, []);

  const handleFundingAdd = () => {
    onFundingUpdate("add", { agency, directorate, award_number: awardNumber, award_amount: awardAmount, agency_other: agencyOther });
    setAgency(""); setDirectorate(""); setAwardNumber(""); setAwardAmount(""); setAgencyOther("");
  };

  const handleDomainChange = (e) => {
    const val = e.target.value;
    setSelectedDomain(val);
    setSubdomainOptions(subdomainsMapping[val] || []);
    setSelectedSubdomain("");
  };

  const handleCommunityAdd = () => {
    const community = selectedSubdomain ? `${selectedDomain}:${selectedSubdomain}` : selectedDomain;
    onCommunityUpdate("add", community);
    setSelectedDomain(""); setSelectedSubdomain(""); setSubdomainOptions([]);
  };

  const handleTopicKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === ",") && topicInput) {
      e.preventDefault();
      if (!topics.find(t => t.toLowerCase() === topicInput.toLowerCase())) {
        onTagChange([...topics, topicInput]);
      }
      setTopicInput("");
    }
  };

  const fundingStr = projectFunding.length > 0
    ? projectFunding.map(f => parseFundingStr(f)).join("; ")
    : null;

  return (
    <>
      {/* Funding */}
      <div>
        <div style={subLabelStyle}>Funding Information</div>
        <div style={{ fontSize: 11.5, color: "var(--fp-muted)", background: "var(--fp-surface-alt)", border: "1px solid var(--fp-border)", padding: "7px 10px" }}>
          {fundingStr || "This project has no funding added yet."}
        </div>
        {editMode && projectFunding.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 6 }}>
            {projectFunding.map((f, i) => (
              <span key={`funding-${i}`} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#2196C9", padding: "3px 7px" }}>
                {parseFundingStr(f)}
                <X size={11} style={{ cursor: "pointer" }} onClick={() => onFundingUpdate("remove", f)} />
              </span>
            ))}
          </div>
        )}
        {editMode && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7, alignItems: "flex-end", marginTop: 8 }}>
            <label style={{ flex: "1 1 120px", minWidth: 0 }}>
              <span style={smallLabelStyle}>Agency*</span>
              <select value={agency} onChange={(e) => setAgency(e.target.value)} style={smallSelectStyle}>
                <option value="">Choose…</option>
                {agencyOptions.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
              </select>
            </label>
            {agency === "NSF" && (
              <label style={{ flex: "1 1 120px", minWidth: 0 }}>
                <span style={smallLabelStyle}>NSF Directorate</span>
                <select value={directorate} onChange={(e) => setDirectorate(e.target.value)} style={smallSelectStyle}>
                  <option value="">Choose…</option>
                  {directorateOptions.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                </select>
              </label>
            )}
            {agency === "Other" && (
              <label style={{ flex: "1 1 120px", minWidth: 0 }}>
                <span style={smallLabelStyle}>Agency Name</span>
                <input value={agencyOther} onChange={(e) => setAgencyOther(e.target.value)} style={smallInputStyle} />
              </label>
            )}
            <label style={{ flex: "1 1 110px", minWidth: 0 }}>
              <span style={smallLabelStyle}>Award Number</span>
              <input value={awardNumber} onChange={(e) => setAwardNumber(e.target.value)} style={smallInputStyle} />
            </label>
            <label style={{ flex: "1 1 90px", minWidth: 0 }}>
              <span style={smallLabelStyle}>Amount</span>
              <input value={awardAmount} onChange={(e) => setAwardAmount(e.target.value)} style={smallInputStyle} />
            </label>
            <label style={{ flex: "0 0 auto" }}>
              <span style={{ ...smallLabelStyle, visibility: "hidden" }}>&nbsp;</span>
              <button
                type="button"
                onClick={handleFundingAdd}
                disabled={!agency}
                style={{
                  background: "transparent", border: "1px solid var(--fp-blue-tint-border)", color: "var(--fp-blue)",
                  fontSize: 11.5, fontWeight: 600, padding: "0 12px", height: 29, cursor: agency ? "pointer" : "not-allowed",
                  opacity: agency ? 1 : 0.5,
                }}
              >
                Add
              </button>
            </label>
          </div>
        )}
      </div>

      {/* Community */}
      <div>
        <div style={subLabelStyle}>Community</div>
        {communities.length > 0 ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {communities.map((c, i) => (
              <span key={`comm-${i}`} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#2196C9", padding: "3px 7px" }}>
                {c}
                {editMode && <X size={11} style={{ cursor: "pointer" }} onClick={() => onCommunityUpdate("remove", c)} />}
              </span>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: 11.5, color: "var(--fp-muted)", background: "var(--fp-surface-alt)", border: "1px solid var(--fp-border)", padding: "7px 10px" }}>
            This project has no community tag added yet.
          </div>
        )}
        {editMode && (
          <div style={{ display: "flex", gap: 7, alignItems: "flex-end", marginTop: 8 }}>
            <label style={{ flex: "1 1 0", minWidth: 0 }}>
              <span style={smallLabelStyle}>Science Domain</span>
              <select value={selectedDomain} onChange={handleDomainChange} style={smallSelectStyle}>
                <option value="">Choose…</option>
                {domainOptions.map((d, i) => <option key={i} value={d}>{d}</option>)}
              </select>
            </label>
            {subdomainOptions.length > 0 && (
              <label style={{ flex: "1 1 0", minWidth: 0 }}>
                <span style={smallLabelStyle}>Sub-domain</span>
                <select value={selectedSubdomain} onChange={(e) => setSelectedSubdomain(e.target.value)} style={smallSelectStyle}>
                  <option value="">Choose…</option>
                  {subdomainOptions.map((s, i) => <option key={i} value={s}>{s}</option>)}
                </select>
              </label>
            )}
            <label style={{ flex: "0 0 auto" }}>
              <span style={{ ...smallLabelStyle, visibility: "hidden" }}>&nbsp;</span>
              <button
                type="button"
                onClick={handleCommunityAdd}
                disabled={!selectedDomain}
                style={{
                  background: "transparent", border: "1px solid var(--fp-blue-tint-border)", color: "var(--fp-blue)",
                  fontSize: 11.5, fontWeight: 600, padding: "0 12px", height: 29, cursor: selectedDomain ? "pointer" : "not-allowed",
                  opacity: selectedDomain ? 1 : 0.5,
                }}
              >
                Add
              </button>
            </label>
          </div>
        )}
      </div>

      {/* Project Topics */}
      <div>
        <div style={subLabelStyle}>Project Topics</div>
        {topics.length > 0 ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {topics.map((t, i) => (
              <span key={`topic-${i}`} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#2196C9", padding: "3px 7px" }}>
                {t}
                {editMode && <X size={11} style={{ cursor: "pointer" }} onClick={() => onTagChange(topics.filter((_, idx) => idx !== i))} />}
              </span>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: 11.5, color: "var(--fp-muted)", background: "var(--fp-surface-alt)", border: "1px solid var(--fp-border)", padding: "7px 10px" }}>
            This project has no project topic added yet.
          </div>
        )}
        {editMode && (
          <input
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            onKeyDown={handleTopicKeyDown}
            placeholder="Add a project topic (press Enter)"
            style={{ ...smallInputStyle, marginTop: 8 }}
          />
        )}
      </div>
    </>
  );
};

export default ProjectBasicInfoTable;
