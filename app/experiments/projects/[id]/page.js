"use client";

import { useState, useEffect, useCallback } from "react";
import Joi from "joi";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import moment from "moment";
import safeParse from "@/utils/safeHtml";

// hooks
import useForm from "@/lib/hooks/useForm";

// components
import SpinnerFullPage from "@/components/common/SpinnerFullPage";
import ArtifactListPage from "@/components/Artifacts/ArtifactListPage";
import ProjectPublications from "@/components/Project/ProjectPublications";
import ProjectMemberships from "@/components/Project/Personnel/ProjectMemberships";
import ProjectProfile from "@/components/Project/ProjectProfile";
import ProjectBasicInfoTable from "@/components/Project/ProjectBasicInfoTable";
import PersistentStorage from "@/components/Project/Storage/PersistentStorage";
import NewProjectForm from "@/components/Project/NewProjectForm";
import Slices from "@/components/Experiment/Slices";

// services
import portalData from "@/services/portalData.json";
import { getCurrentUser } from "@/services/peopleService";
import {
  getProjectById,
  getProjectTags,
  deleteProject,
  updateProject,
  updateTags,
  updateProjectPersonnel,
  updateProjectTokenHolders,
  updateProjectCommunity,
  updateProjectFunding,
  updateMatrix,
  updateProjectTopics,
  updateProjectReviewStatus,
  updateProjectExpirationTime,
} from "@/services/projectService";
import sleep from "@/utils/sleep";

// lib
import checkGlobalRoles from "@/lib/permissions/checkGlobalRoles";

// utils
import utcToLocalTimeParser from "@/utils/utcToLocalTimeParser";
import toLocaleTime from "@/utils/toLocaleTime";
import { AlertTriangle, LogIn, Star, Loader2, Save, Pencil, X } from "lucide-react";
import Wysiwyg from "@/components/common/Form/Wysiwyg";
import CalendarDateTime from "@/components/common/CalendarDateTime";


const projectAllOptions = ["show_project_owners", "show_project_members"];

const optionsDisplayMapping = {
  show_project_owners: "Project Owners",
  show_project_members: "Project Members",
};

const publicOptions = ["Yes", "No"];

const formSchema = {
  uuid: Joi.string().allow(""),
  name: Joi.string().required().label("Name"),
  description: Joi.string().required().label("Description"),
  facility: Joi.string().required().label("Facility"),
  tags: Joi.array(),
  expired: Joi.string().allow(""),
  modified: Joi.string().allow(""),
  created: Joi.string().allow(""),
  lead_name: Joi.string().allow(""),
  lead_id: Joi.string().allow(""),
  lead_email: Joi.string().allow(""),
  is_creator: Joi.boolean(),
  is_member: Joi.boolean(),
  is_owner: Joi.boolean(),
  is_token_holder: Joi.boolean(),
  is_public: Joi.string().required().label("Public"),
  project_type: Joi.string().required().label("Project Type"),
  is_locked: Joi.boolean(),
  allOptions: Joi.array(),
  selectedOptions: Joi.array(),
  project_funding: Joi.array(),
  communities: Joi.array(),
  topics: Joi.array(),
};

const initialData = {
  uuid: "",
  name: "",
  description: "",
  facility: "",
  tags: [],
  expired: "",
  modified: "",
  created: "",
  lead_name: "",
  lead_id: "",
  lead_email: "",
  is_creator: false,
  is_member: false,
  is_owner: false,
  is_token_holder: false,
  is_public: false,
  is_locked: false,
  project_type: "research",
  allOptions: projectAllOptions,
  selectedOptions: [],
  project_funding: [],
  communities: [],
  topics: [],
};

function mapToViewModel(project) {
  return {
    uuid: project.uuid,
    name: project.name,
    description: project.description,
    facility: project.facility,
    tags: project.tags,
    expired: project.expires_on,
    modified: project.modified,
    created: project.created,
    lead_name: project.project_lead.name,
    lead_id: project.project_lead.uuid,
    lead_email: project.project_lead.email,
    is_creator: project.memberships.is_creator,
    is_member: project.memberships.is_member,
    is_owner: project.memberships.is_owner,
    is_token_holder: project.memberships.is_token_holder,
    is_public: project.is_public ? "Yes" : "No",
    project_type: project.project_type,
    is_locked: project.is_locked,
    allOptions: projectAllOptions,
    selectedOptions: Object.keys(project.preferences).filter(
      (key) => project.preferences[key] && projectAllOptions.includes(key)
    ),
    project_funding: project.project_funding,
    topics: project.topics,
    communities: project.communities,
  };
}

function checkProjectExpiration(expirationTime) {
  if (expirationTime) {
    const utcDateTime = expirationTime.substring(0, 19);
    const stillUtc = moment.utc(utcDateTime).toDate();
    return stillUtc < new Date();
  }
  return false;
}

function checkProjectExpireInOneMonth(expirationTime) {
  if (expirationTime) {
    const utcDateTime = expirationTime.substring(0, 19);
    const stillUtc = moment.utc(utcDateTime).toDate();
    return stillUtc < moment(new Date()).add(1, "M");
  }
  return false;
}

// ─── Design token styles ───
const sectionHeaderStyle = {
  padding: "9px 14px",
  borderBottom: "1px solid #E2E6EA",
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "#1B3A5C",
};
const labelStyle = { display: "block", fontSize: 11, fontWeight: 600, color: "#5A6370", marginBottom: 5 };
const inputStyle = { width: "100%", height: 30, border: "1px solid #E2E6EA", background: "#fff", fontSize: 12, color: "#2D3540", padding: "0 9px", outline: "none" };
const selectStyle = { width: "100%", height: 30, border: "1px solid #E2E6EA", background: "#fff", fontSize: 12, color: "#2D3540", padding: "0 7px" };
const btnOutline = {
  flex: "0 0 auto",
  whiteSpace: "nowrap",
  background: "transparent",
  border: "1px solid #1A73B5",
  color: "#1A73B5",
  fontSize: 12,
  fontWeight: 600,
  padding: "0 12px",
  height: 30,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 7,
};

// ─── Tab configuration ───
const tabDefs = [
  { name: "Basic Information", hash: "#info" },
  { name: "Memberships", hash: "#memberships" },
  { name: "Slices", hash: "#slices" },
  { name: "Persistent Storage", hash: "#volumes" },
  { name: "Artifacts", hash: "#artifacts" },
  { name: "Publications", hash: "#publications" },
];

export default function ProjectFormPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id;

  const { data, setData, errors, handleChange, handleSubmit, handleInputBoxCheck, handleWysiwygChange } =
    useForm(initialData, formSchema, null);

  const [originalProject, setOriginalProject] = useState({ name: "", profile: { references: [] } });
  const [user, setUser] = useState({});
  const [globalRoles, setGlobalRoles] = useState({
    isProjectAdmin: false,
    isFacilityOperator: false,
    isActiveUser: false,
    isJupterhubUser: false,
  });
  const [isActive, setIsActive] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [owners, setOwners] = useState([]);
  const [members, setMembers] = useState([]);
  const [tokenHolders, setTokenHolders] = useState([]);
  const [membershipsKey, setMembershipsKey] = useState(0);
  const [tagVocabulary, setTagVocabulary] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [spinner, setSpinner] = useState({ text: "", btnText: "", btnPath: "" });
  const [selectedTags, setSelectedTags] = useState([]);
  const [originalTags, setOriginalTags] = useState([]);
  const [projectFunding, setProjectFunding] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [fabricMatrix, setFabricMatrix] = useState("");
  const [topics, setTopics] = useState([]);
  const [permQuery, setPermQuery] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [idCopied, setIdCopied] = useState(false);

  const populateProject = useCallback(
    async (roles) => {
      if (projectId === "new") {
        setIsInitialLoading(false);
        return;
      }

      try {
        const { data: projectData } = await getProjectById(projectId);
        const project = projectData.results[0];

        if (
          project.memberships &&
          !project.memberships.is_creator &&
          !project.memberships.is_member &&
          !project.memberships.is_owner &&
          !roles.isFacilityOperator
        ) {
          setData(project);
          setFabricMatrix(
            project.profile.references.length > 0 ? project.profile.references["fabric_matrix"] : ""
          );
        } else {
          setOriginalProject(project);
          setData(mapToViewModel(project));
          setFabricMatrix(
            project.profile.references.length > 0 ? project.profile.references[0].url : ""
          );
          setProjectFunding(project.project_funding);
          setTopics(project.topics);
          setCommunities(project.communities);
          setOwners(project.project_owners);
          setMembers(project.project_members);
          setTokenHolders(project.token_holders);
          setSelectedTags(project.tags);
          setOriginalTags(project.tags);
          setIsActive(project.active);
        }
        setIsInitialLoading(false);
      } catch (err) {
        setIsInitialLoading(false);
        toast.error("Failed to load project.");
        if (err.response && err.response.status === 404) {
          router.push("/about/not-found");
        }
      }
    },
    [projectId, router, setData]
  );

  useEffect(() => {
    async function init() {
      const hash = window.location.hash;
      const activeMap = { "#info": 0, "#memberships": 1, "#slices": 2, "#volumes": 3, "#artifacts": 4, "#publications": 5 };
      if (hash && activeMap[hash] !== undefined) {
        setActiveIndex(activeMap[hash]);
      }

      try {
        const { data: res1 } = await getProjectTags();
        setTagVocabulary(res1.results);
      } catch (err) {
        toast.error("Failed to get tags.");
      }

      let roles = globalRoles;
      try {
        const { data: res2 } = await getCurrentUser();
        setUser(res2.results[0]);
        roles = checkGlobalRoles(res2.results[0]);
        setGlobalRoles(roles);
      } catch (err) {
        toast.error("User's credential is expired. Please re-login.");
        router.push("/experiments/projects");
        return;
      }

      await populateProject(roles);
    }

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const parsePreferences = () => {
    const preferences = {};
    for (const option of projectAllOptions) {
      preferences[option] = data.selectedOptions.includes(option);
    }
    return preferences;
  };

  const handleUpdateProject = async () => {
    setIsSaving(true);

    const originalMatrix =
      originalProject.profile.references.length > 0 ? originalProject.profile.references[0].url : "";
    try {
      await updateProject(data, parsePreferences());
      await updateProjectFunding(data.uuid, projectFunding);
      await updateProjectCommunity(data.uuid, communities);
      await updateProjectTopics(data.uuid, topics);
      if (fabricMatrix !== originalMatrix) {
        await updateMatrix(data.uuid, fabricMatrix);
      }
      setIsSaving(false);
      setEditMode(false);
      toast.success("Project updated successfully!");
    } catch (err) {
      setIsSaving(false);
      toast.error("Failed to save project.");
    }
  };

  const handleTagCheck = (option) => {
    if (option === "all") {
      setSelectedTags((prev) => (prev.length === tagVocabulary.length ? [] : tagVocabulary));
    } else {
      setSelectedTags((prev) =>
        prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option]
      );
    }
  };

  const handleUpdateFunding = (operation, funding) => {
    if (operation === "add") {
      setProjectFunding((prev) => [...prev, funding]);
    } else if (operation === "remove") {
      setProjectFunding((prev) =>
        prev.filter((f) => JSON.stringify(f) !== JSON.stringify(funding))
      );
    }
  };

  const handleUpdateCommunity = (operation, community) => {
    if (operation === "add") {
      setCommunities((prev) => [...prev, community]);
    } else if (operation === "remove") {
      setCommunities((prev) => prev.filter((c) => c !== community));
    }
  };

  const handleUpdateMatrix = (e) => {
    setFabricMatrix(e.target.value);
  };

  const handlePermissionUpdate = async () => {
    setShowSpinner(true);
    setSpinner({ text: "Updating project permissions...", btnText: "", btnPath: "" });
    try {
      await updateTags(data.uuid, selectedTags);
      setOriginalTags(selectedTags);
      toast.success("Permissions updated successfully.");
    } catch (err) {
      toast.error("Failed to save project permissions.");
    }
    setShowSpinner(false);
    setSpinner({ text: "", btnText: "", btnPath: "" });
  };

  const handleTabChange = (newIndex) => {
    setActiveIndex(newIndex);
    router.push(`/experiments/projects/${projectId}${tabDefs[newIndex].hash}`);
  };

  const handleDeleteProject = async (project) => {
    try {
      router.push("/experiments/projects");
      toast.info("Deletion request is in process. You'll receive a message when the project is successfully deleted.");
      await deleteProject(project.uuid);
      toast.success("Project deleted successfully.");
    } catch (err) {
      toast.error("Failed to delete project.");
      router.push("/experiments/projects");
    }
  };

  const handlePersonnelUpdate = (personnelType, userIDs, operation) => {
    setShowSpinner(true);
    setSpinner({
      text: `Updating ${personnelType}... This process may take a while. Please feel free to use other portal features while waiting. You will receive a message when the update is completed.`,
      btnText: "Back to Project List",
      btnPath: "/experiments/projects",
    });

    updateProjectPersonnel(data.uuid, userIDs, operation, personnelType)
      .then(async () => {
        try {
          const { data: projectData } = await getProjectById(projectId);
          const project = projectData.results[0];
          setOwners(project.project_owners);
          setMembers(project.project_members);
        } catch {
          // ignore refresh error
        }
        setShowSpinner(false);
        setSpinner({ text: "", btnText: "", btnPath: "" });
        setMembershipsKey(k => k + 1);
        toast.success(`${personnelType} updated successfully.`);
      })
      .catch(() => {
        setShowSpinner(false);
        setSpinner({ text: "", btnText: "", btnPath: "" });
        toast.error(`Failed to update ${personnelType}.`);
      });
  };

  const handleUpdateTokenHolders = (personnelType, tokenHolderIDs, operation) => {
    setShowSpinner(true);
    setSpinner({
      text: "Updating token holders... This process may take a while.",
      btnText: "Back to Project List",
      btnPath: "/experiments/projects",
    });

    updateProjectTokenHolders(data.uuid, operation, tokenHolderIDs)
      .then(async () => {
        try {
          const { data: projectData } = await getProjectById(projectId);
          const project = projectData.results[0];
          setTokenHolders(project.token_holders);
          setMembers(project.project_members);
        } catch {
          // ignore refresh error
        }
        setShowSpinner(false);
        setSpinner({ text: "", btnText: "", btnPath: "" });
        setMembershipsKey(k => k + 1);
        toast.success("Token holders updated successfully.");
      })
      .catch(() => {
        setShowSpinner(false);
        setSpinner({ text: "", btnText: "", btnPath: "" });
        toast.error("Failed to update token holders.");
      });
  };

  const handleUpdateTopics = (newTopics) => {
    setTopics(newTopics);
  };

  const handleToggleReviewSwitch = async () => {
    const newStatus = !isActive;
    setShowSpinner(true);
    setSpinner({ text: "Updating project review status...", btnText: "", btnPath: "" });
    try {
      await updateProjectReviewStatus(data.uuid, !newStatus);
      toast.success("Project review status updated successfully.");
      await sleep(1000);
      window.location.reload();
    } catch (err) {
      toast.error("Failed to update project review status.");
      setShowSpinner(false);
      setSpinner({ text: "", btnText: "", btnPath: "" });
    }
  };

  const canUpdate =
    !checkProjectExpiration(data.expired) &&
    (globalRoles.isFacilityOperator || ((data.is_creator || data.is_owner) && isActive));

  const urlSuffix = `email=${user.email}&customfield_10058=${data.uuid}&customfield_10059=${encodeURIComponent(data.name)}`;

  // ─── Loading skeleton ───
  if (isInitialLoading) {
    return (
      <div style={{ padding: "14px 18px 26px" }}>
        <div className="skeleton-title" style={{ width: "35%", marginBottom: 12 }} />
        <div className="skeleton-block" style={{ height: 40, marginBottom: 12 }} />
        <div className="skeleton-block" style={{ height: 300 }} />
      </div>
    );
  }

  if (showSpinner) {
    return (
      <div style={{ padding: "14px 18px 26px" }}>
        <SpinnerFullPage
          showSpinner={showSpinner}
          text={spinner.text}
          btnText={spinner.btnText}
          btnPath={spinner.btnPath}
        />
      </div>
    );
  }

  if (data.is_locked && !checkProjectExpiration(data.expired)) {
    return (
      <div style={{ padding: "14px 18px 26px" }}>
        <SpinnerFullPage
          showSpinner={true}
          text="This project is locked because an update is in process. Please feel free to use other portal features while waiting."
          btnText="Back to Project list"
          btnPath="/experiments/projects"
        />
      </div>
    );
  }

  // 1. New project.
  if (projectId === "new") {
    return <NewProjectForm />;
  }

  // 2. View public project (non-member, non-FO).
  if (!data.is_owner && !data.is_member && !data.is_creator && !globalRoles.isFacilityOperator) {
    return (
      <div style={{ padding: "14px 18px 26px" }}>
        <ProjectProfile project={data} />
      </div>
    );
  }

  // 3. Full project detail for PC/PO/PM or FO.
  const projectName = originalProject.name || data.name;
  const isExpired = checkProjectExpiration(data.expired);
  const expiresSoon = !isExpired && checkProjectExpireInOneMonth(data.expired);

  // Facts bar data
  const facts = [
    { k: "Expiration", v: data.expired ? toLocaleTime(data.expired) : "—" },
    { k: "Modified", v: data.modified ? toLocaleTime(data.modified) : "—" },
    { k: "Created", v: data.created ? toLocaleTime(data.created) : "—" },
    { k: "Lead Name", v: data.lead_name || "—" },
    { k: "Lead Email", v: data.lead_email || "—" },
    { k: "Lead ID", v: data.lead_id || "—" },
  ];

  // Filtered permissions for display
  const filteredTags = permQuery
    ? (globalRoles.isFacilityOperator ? tagVocabulary : originalTags).filter(t => t.toLowerCase().includes(permQuery.toLowerCase()))
    : (globalRoles.isFacilityOperator ? tagVocabulary : originalTags);

  return (
    <div style={{ padding: "14px 18px 26px" }}>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "#9BA3AE", marginBottom: 9 }}>
        <Link href="/experiments/projects" style={{ color: "#1A73B5" }}>Projects</Link>
        <span>/</span>
        <span style={{ color: "#2D3540" }}>{projectName}</span>
      </div>

      {/* Title bar */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", marginBottom: 12 }}>
        <h1 style={{ margin: 0, fontSize: 19, fontWeight: 600, color: "#1B3A5C" }}>{projectName}</h1>
        <span style={{ flex: "0 0 auto", fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, color: "#5A6370", border: "1px solid #E2E6EA", padding: "2px 7px", whiteSpace: "nowrap" }}>
          {data.project_type}
        </span>
        <span style={{
          flex: "0 0 auto", fontSize: 10.5, fontWeight: 600, padding: "2px 7px", whiteSpace: "nowrap",
          color: data.is_public === "Yes" ? "#1E7A45" : "#5A6370",
          background: data.is_public === "Yes" ? "#E7F4EC" : "#F0F2F5",
        }}>
          {data.is_public === "Yes" ? "PUBLIC" : "PRIVATE"}
        </span>
        {globalRoles.isFacilityOperator && (
          <span style={{
            display: "flex", flex: "0 0 auto", alignItems: "center", gap: 6,
            fontSize: 10.5, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase",
            color: "#8A6D00", background: "#FDF6DC", border: "1px solid #F0D67A", padding: "3px 8px", whiteSpace: "nowrap",
          }}>
            <Star size={12} strokeWidth={1.8} color="#8A6D00" />
            Facility Operator
          </span>
        )}
        <span style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 8, flex: "0 0 auto", marginLeft: "auto" }}>
          {canUpdate && (
            <>
              <button
                type="button"
                onClick={() => window.open(`${portalData.jiraLinks.projectPermissionRequest}?${urlSuffix}`, "_blank")}
                style={btnOutline}
              >
                Request Permissions
              </button>
              <button
                type="button"
                onClick={() => window.open(`${portalData.jiraLinks.storageRequest}?${urlSuffix}`, "_blank")}
                style={btnOutline}
              >
                Request Storage
              </button>
            </>
          )}
          <Link href="/experiments/projects" style={{ textDecoration: "none" }}>
            <button type="button" style={btnOutline}>
              <LogIn size={14} strokeWidth={1.5} />
              Back to Project List
            </button>
          </Link>
        </span>
      </div>

      {/* Expiration warnings */}
      {isExpired && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, border: "1px solid #E8B4B1", background: "#FBEDEC", padding: "10px 14px", fontSize: 12, color: "#A0322C", marginBottom: 12 }}>
          <AlertTriangle size={14} />
          <span>This project is expired and no operations are allowed. Please submit a ticket to renew the project.</span>
          <div style={{ flex: 1 }} />
          <button
            type="button"
            onClick={() => window.open(`${portalData.jiraLinks.renewProjectRequest}?${urlSuffix}`, "_blank")}
            style={{ ...btnOutline, borderColor: "#A0322C", color: "#A0322C" }}
          >
            Renew Project
          </button>
        </div>
      )}
      {expiresSoon && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, border: "1px solid #F0D67A", background: "#FDF6DC", padding: "10px 14px", fontSize: 12, color: "#5A4600", marginBottom: 12 }}>
          <AlertTriangle size={14} />
          <span>
            This project is going to expire in a month on {utcToLocalTimeParser(data.expired)}.
            {canUpdate ? " Please submit a ticket to renew the project." : " Please contact your project owner to request project renewal."}
          </span>
          <div style={{ flex: 1 }} />
          {canUpdate && (
            <button
              type="button"
              onClick={() => window.open(`${portalData.jiraLinks.renewProjectRequest}?${urlSuffix}`, "_blank")}
              style={{ ...btnOutline, borderColor: "#8A6D00", color: "#8A6D00" }}
            >
              Renew Project
            </button>
          )}
        </div>
      )}

      {/* Facts bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 1, border: "1px solid #E2E6EA", marginBottom: 12, overflowX: "auto", background: "#E2E6EA" }}>
        {facts.map((f, i) => (
          <div key={i} style={{ background: "#fff", padding: "9px 12px" }}>
            <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#9BA3AE" }}>{f.k}</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#2D3540", marginTop: 4, wordBreak: "break-all" }}>{f.v}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 2, borderBottom: "1px solid #E2E6EA", marginBottom: 12 }}>
        {tabDefs.map((tab, i) => {
          const active = activeIndex === i;
          return (
            <button
              key={tab.hash}
              onClick={() => handleTabChange(i)}
              style={{
                background: active ? "#fff" : "transparent",
                border: active ? "1px solid #E2E6EA" : "1px solid transparent",
                borderBottom: active ? "1px solid #fff" : "1px solid transparent",
                marginBottom: -1,
                padding: "8px 14px",
                fontSize: 12,
                fontWeight: active ? 600 : 400,
                color: active ? "#1B3A5C" : "#5A6370",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* ═══ Tab 0: Basic Information ═══ */}
      {activeIndex === 0 && (
        <div>
          {/* FO review toggle */}
          {(globalRoles.isFacilityOperator || globalRoles.isProjectAdmin) && (
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, border: "1px solid #CFE4F5", background: "#EAF4FB", padding: "10px 14px", fontSize: 12, color: "#1B3A5C", marginBottom: 12 }}>
              <span>For Facility Operator and Project Admin Only: Toggle the switch to set the project as active or inactive after review.</span>
              <div style={{ flex: 1 }} />
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={handleToggleReviewSwitch}
                  style={{ accentColor: "#1A73B5" }}
                />
                <span style={{ fontSize: 11.5, fontWeight: 600 }}>Active</span>
              </label>
            </div>
          )}
          {!isExpired && !isActive && (
            <div style={{ border: "1px solid #F0D67A", background: "#FDF6DC", padding: "10px 14px", fontSize: 12, color: "#5A4600", marginBottom: 12, lineHeight: 1.5 }}>
              <AlertTriangle size={14} style={{ marginRight: 6 }} />
              This project is currently under review. If you are a Project Owner, please update the project information to include more details for the review.
            </div>
          )}

          {/* Page-level Edit / Save bar */}
          {canUpdate && !editMode && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
              <button
                type="button"
                onClick={() => setEditMode(true)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  background: "#1A73B5", color: "#fff", border: "none",
                  fontSize: 12, fontWeight: 600, padding: "6px 16px", cursor: "pointer",
                }}
              >
                <Pencil size={12} /> Edit
              </button>
            </div>
          )}
          {canUpdate && editMode && (
            <div style={{
              position: "sticky", top: 0, zIndex: 20,
              display: "flex", alignItems: "center", gap: 10,
              background: "#FFF9E6", borderBottom: "2px solid #F5C518",
              padding: "8px 14px", marginBottom: 10,
            }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#5A4600" }}>
                Editing — remember to save your changes
              </span>
              <div style={{ flex: 1 }} />
              <button
                type="button"
                onClick={() => { setData(mapToViewModel(originalProject)); setSelectedTags(originalTags); setEditMode(false); }}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 4,
                  background: "#fff", color: "#5A6370", border: "1px solid #E2E6EA",
                  fontSize: 12, fontWeight: 600, padding: "5px 14px", cursor: "pointer",
                }}
              >
                <X size={12} /> Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdateProject}
                disabled={isSaving}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  background: isSaving ? "#E2E6EA" : "#1A73B5",
                  color: isSaving ? "#9BA3AE" : "#fff", border: "none",
                  fontSize: 12, fontWeight: 600, padding: "5px 16px",
                  cursor: isSaving ? "not-allowed" : "pointer",
                }}
              >
                {isSaving && <Loader2 size={13} className="spin-icon" />}
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 1fr)", gap: 12, alignItems: "stretch" }}>
            {/* Left: Basic information card */}
            <section style={{ border: "1px solid #E2E6EA", background: "#fff" }}>
              <div style={sectionHeaderStyle}>Basic information</div>
              {/* Read-only info grid */}
              {!editMode && (
                <div style={{ padding: "11px 14px", display: "grid", gridTemplateColumns: "112px minmax(0, 1fr)", gap: "8px 12px", fontSize: 12 }}>
                  <span style={{ color: "#9BA3AE" }}>Name</span>
                  <span style={{ color: "#2D3540" }}>{data.name}</span>
                  <span style={{ color: "#9BA3AE" }}>Description</span>
                  <div style={{ color: "#2D3540", lineHeight: 1.5, fontSize: 12, fontFamily: "inherit", overflow: "hidden", wordBreak: "break-word" }} className="parsed-html-reset">{safeParse(data.description || "")}</div>
                  <span style={{ color: "#9BA3AE" }}>Facility</span>
                  <span style={{ color: "#2D3540" }}>{data.facility}</span>
                  <span style={{ color: "#9BA3AE" }}>Public</span>
                  <span style={{ color: "#2D3540" }}>{data.is_public}</span>
                  <span style={{ color: "#9BA3AE" }}>Project Type</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#2D3540" }}>{data.project_type}</span>
                  <span style={{ color: "#9BA3AE" }}>FABRIC Matrix</span>
                  <span style={{ color: fabricMatrix ? "#2D3540" : "#9BA3AE" }}>{fabricMatrix || "—"}</span>
                </div>
              )}
              {/* Edit form */}
              {canUpdate && editMode && (
                <div style={{ padding: "11px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
                  <label style={{ display: "block" }}>
                    <span style={labelStyle}>Name</span>
                    <input name="name" value={data.name} onChange={handleChange} style={inputStyle} />
                    {errors.name && <div style={{ fontSize: 11, color: "#D9534F", marginTop: 3 }}>{errors.name}</div>}
                  </label>
                  <div style={{ marginBottom: 0 }}>
                    <Wysiwyg
                      name="description"
                      label="Description"
                      content={data.description}
                      onChange={(e) => handleChange({ target: { name: "description", value: e.target.value } })}
                    />
                    {errors.description && <div style={{ fontSize: 11, color: "#D9534F", marginTop: 3 }}>{errors.description}</div>}
                  </div>
                  <label style={{ display: "block" }}>
                    <span style={labelStyle}>Facility</span>
                    <select name="facility" value={data.facility} onChange={handleChange} style={selectStyle}>
                      {portalData.facilityOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                  <label style={{ display: "block" }}>
                    <span style={labelStyle}>Public</span>
                    <select name="is_public" value={data.is_public} onChange={handleChange} style={selectStyle}>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </label>
                  <label style={{ display: "block" }}>
                    <span style={labelStyle}>Project Type</span>
                    <select name="project_type" value={data.project_type} onChange={handleChange} style={selectStyle}>
                      {portalData.projectTypeOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                  {data.is_public === "Yes" && (
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#5A6370", marginBottom: 6 }}>Privacy Preferences</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {projectAllOptions.map((option) => {
                          const checked = data.selectedOptions.includes(option);
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => handleInputBoxCheck(option)}
                              style={{
                                display: "flex", alignItems: "center", gap: 6,
                                background: "transparent",
                                border: "1px solid " + (checked ? "#1A73B5" : "#E2E6EA"),
                                padding: "4px 8px", fontSize: 11,
                                color: checked ? "#1A73B5" : "#5A6370", cursor: "pointer",
                              }}
                            >
                              <span style={{
                                width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center",
                                border: "1px solid " + (checked ? "#1A73B5" : "#E2E6EA"),
                                background: checked ? "#1A73B5" : "transparent", flex: "0 0 12px",
                              }}>
                                {checked && (
                                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4">
                                    <path d="m5 13 4.5 4.5L19 7" />
                                  </svg>
                                )}
                              </span>
                              <span>{optionsDisplayMapping[option]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <label style={{ display: "block" }}>
                    <span style={labelStyle}>FABRIC Matrix</span>
                    <input value={fabricMatrix} onChange={handleUpdateMatrix} style={inputStyle} />
                  </label>
                </div>
              )}
            </section>

            {/* Right: Funding, community & topics */}
            <section style={{ border: "1px solid #E2E6EA", background: "#fff" }}>
              <div style={sectionHeaderStyle}>Funding, community &amp; topics</div>
              <div style={{ padding: "11px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
                <ProjectBasicInfoTable
                  project={data}
                  projectTags={originalTags}
                  projectFunding={projectFunding}
                  fabricMatrix={fabricMatrix}
                  communities={communities}
                  topics={topics}
                  canUpdate={canUpdate}
                  editMode={editMode}
                  isFO={globalRoles.isFacilityOperator}
                  onDeleteProject={handleDeleteProject}
                  onFundingUpdate={handleUpdateFunding}
                  onMatrixUpdate={handleUpdateMatrix}
                  onCommunityUpdate={handleUpdateCommunity}
                  onUpdateProject={handleUpdateProject}
                  onTagChange={handleUpdateTopics}
                />
              </div>
            </section>

            {/* Full-width: Other information */}
            <section style={{ border: "1px solid #E2E6EA", background: "#fff", gridColumn: "1 / -1" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderBottom: "1px solid #E2E6EA" }}>
                <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "#1B3A5C" }}>Other information</span>
                <div style={{ flex: 1 }} />
                <span style={{ fontSize: 11, color: "#9BA3AE" }}>Project ID</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#2D3540" }}>{data.uuid}</span>
                {idCopied ? (
                  <span style={{ fontSize: 11, fontWeight: 500, color: "#1E7A45" }}>Copied!</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => { navigator.clipboard.writeText(data.uuid); setIdCopied(true); setTimeout(() => setIdCopied(false), 2000); }}
                    style={{ background: "transparent", border: "1px solid #9BC4E2", color: "#1A73B5", fontSize: 11, fontWeight: 500, padding: "3px 9px", cursor: "pointer" }}
                  >
                    Copy
                  </button>
                )}
              </div>

              {/* View mode: read-only metadata + permissions tags */}
              {!editMode && (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 1, background: "#E2E6EA", borderBottom: "1px solid #E2E6EA" }}>
                    {facts.map((f, i) => (
                      <div key={`meta-${i}`} style={{ background: "#fff", padding: "9px 12px" }}>
                        <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#9BA3AE" }}>{f.k}</div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#2D3540", marginTop: 4, wordBreak: "break-all" }}>{f.v}</div>
                      </div>
                    ))}
                  </div>
                  {/* Read-only permission tags */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderBottom: "1px solid #E2E6EA" }}>
                    <span style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#9BA3AE" }}>Project permissions</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: "11px 14px", background: "#F7FAFD" }}>
                    {originalTags.length > 0 ? originalTags.map((tag) => (
                      <span key={tag} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#fff", background: "#2196C9", padding: "2px 6px", whiteSpace: "nowrap" }}>
                        {tag}
                      </span>
                    )) : (
                      <span style={{ fontSize: 11.5, color: "#9BA3AE" }}>No permissions assigned</span>
                    )}
                  </div>
                </>
              )}

              {/* Edit mode: full editable content */}
              {editMode && (
                <>
                  {/* Metadata grid */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 1, background: "#E2E6EA", borderBottom: "1px solid #E2E6EA" }}>
                    {facts.map((f, i) => (
                      <div key={`meta-${i}`} style={{ background: "#fff", padding: "9px 12px" }}>
                        <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#9BA3AE" }}>{f.k}</div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#2D3540", marginTop: 4, wordBreak: "break-all" }}>{f.v}</div>
                      </div>
                    ))}
                  </div>
                  {/* FO: Expiration date update + Danger zone */}
                  {canUpdate && (
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: "9px 14px", borderBottom: "1px solid #E2E6EA", background: "#FCFDFE" }}>
                      {globalRoles.isFacilityOperator && (
                        <>
                          <span style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#9BA3AE" }}>Expiration date</span>
                          <CalendarDateTime
                            id="projectExpiration"
                            name="projectExpiration"
                            offset={-1}
                            time={data.expired ? new Date(data.expired) : new Date()}
                            onTimeChange={(val) => {
                              const formatted = moment(val).format();
                              setData((prev) => ({ ...prev, expired: formatted }));
                            }}
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await updateProjectExpirationTime(data.uuid, data.expired);
                                toast.success("Expiration date updated successfully.");
                              } catch {
                                toast.error("Failed to update expiration date.");
                              }
                            }}
                            style={{
                              display: "flex", alignItems: "center", gap: 5,
                              background: "#1A73B5", border: "none", color: "#fff",
                              fontSize: 11, fontWeight: 600, padding: "4px 11px", cursor: "pointer",
                            }}
                          >
                            <Save size={12} /> Save
                          </button>
                        </>
                      )}
                      <div style={{ flex: 1 }} />
                      <span style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#9BA3AE" }}>Danger zone</span>
                      <button
                        type="button"
                        onClick={() => { if (window.confirm("Are you sure you want to retire this project?")) handleDeleteProject(data); }}
                        style={{
                          display: "flex", alignItems: "center", gap: 6,
                          background: "transparent", border: "1px solid #E8B4B1", color: "#D9534F",
                          fontSize: 11, fontWeight: 600, padding: "4px 11px", cursor: "pointer",
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
                        Retire Project
                      </button>
                    </div>
                  )}
                  {/* Project permissions */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderBottom: "1px solid #E2E6EA" }}>
                    <span style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "#9BA3AE" }}>Project permissions</span>
                    <div style={{ flex: 1 }} />
                    <div style={{ display: "flex", alignItems: "center", gap: 6, border: "1px solid #E2E6EA", background: "#fff", height: 27, padding: "0 9px", width: 210 }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9BA3AE" strokeWidth="1.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-4.3-4.3" /></svg>
                      <input
                        placeholder="Filter permissions"
                        value={permQuery}
                        onChange={(e) => setPermQuery(e.target.value)}
                        style={{ flex: "1 1 0", minWidth: 0, border: 0, outline: "none", fontSize: 11.5, color: "#2D3540", background: "transparent" }}
                      />
                    </div>
                  </div>
                  {/* Permission tags/toggles */}
                  {globalRoles.isFacilityOperator ? (
                    <>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", padding: "11px 14px", maxHeight: 230, overflowY: "auto", background: "#F7FAFD" }}>
                        <button
                          type="button"
                          onClick={() => handleTagCheck("all")}
                          style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: 0, padding: "2px 0", cursor: "pointer" }}
                        >
                          <span style={{
                            width: 12, height: 12,
                            border: "1px solid #1A73B5",
                            background: selectedTags.length === tagVocabulary.length ? "#1A73B5" : "transparent",
                            flex: "0 0 12px",
                          }} />
                          <span style={{ fontSize: 11, fontWeight: 600, color: "#1B3A5C" }}>Select All</span>
                        </button>
                        {filteredTags.map((tag) => {
                          const checked = selectedTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => handleTagCheck(tag)}
                              style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: 0, padding: "2px 0", cursor: "pointer", fontFamily: "'JetBrains Mono', monospace" }}
                            >
                              <span style={{
                                width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center",
                                border: "1px solid " + (checked ? "#1A73B5" : "#E2E6EA"),
                                background: checked ? "#1A73B5" : "transparent", flex: "0 0 12px",
                              }}>
                                {checked && (
                                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4">
                                    <path d="m5 13 4.5 4.5L19 7" />
                                  </svg>
                                )}
                              </span>
                              <span style={{ fontSize: 10, color: "#2D3540", whiteSpace: "nowrap" }}>{tag}</span>
                            </button>
                          );
                        })}
                        {filteredTags.length === 0 && (
                          <span style={{ fontSize: 11.5, color: "#9BA3AE" }}>No permissions match that filter.</span>
                        )}
                      </div>
                      <div style={{ padding: "10px 14px", borderTop: "1px solid #E2E6EA" }}>
                        <button
                          type="button"
                          onClick={handlePermissionUpdate}
                          style={{ background: "#1A73B5", color: "#fff", border: 0, fontSize: 11.5, fontWeight: 600, padding: "6px 13px", cursor: "pointer" }}
                        >
                          Update Permissions
                        </button>
                      </div>
                    </>
                  ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: "11px 14px", maxHeight: 230, overflowY: "auto", background: "#F7FAFD" }}>
                      {filteredTags.length > 0 ? filteredTags.map((tag) => (
                        <span key={tag} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#fff", background: "#2196C9", padding: "2px 6px", whiteSpace: "nowrap" }}>
                          {tag}
                        </span>
                      )) : (
                        <span style={{ fontSize: 11.5, color: "#9BA3AE" }}>
                          {originalTags.length === 0 ? "No permissions assigned" : "No permissions match that filter."}
                        </span>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ═══ Tab 1: Memberships ═══ */}
      {activeIndex === 1 && (
        <ProjectMemberships
          key={membershipsKey}
          canUpdate={canUpdate}
          owners={owners}
          members={members}
          token_holders={tokenHolders}
          urlSuffix={urlSuffix}
          isTokenHolder={data.is_token_holder}
          isFO={globalRoles.isFacilityOperator}
          projectActive={isActive}
          projectExpired={isExpired}
          onUpdateTokenHolders={handleUpdateTokenHolders}
          onUpdateUsers={handlePersonnelUpdate}
        />
      )}

      {/* ═══ Tab 2: Slices ═══ */}
      {activeIndex === 2 && (
        <Slices
          parent="Projects"
          projectId={data.uuid}
          isProjectExpired={isExpired}
          isActive={isActive}
        />
      )}

      {/* ═══ Tab 3: Persistent Storage ═══ */}
      {activeIndex === 3 && (
        <PersistentStorage parent="Projects" projectId={data.uuid} />
      )}

      {/* ═══ Tab 4: Artifacts ═══ */}
      {activeIndex === 4 && (
        <ArtifactListPage parent="Projects" projectId={data.uuid} />
      )}

      {/* ═══ Tab 5: Publications ═══ */}
      {activeIndex === 5 && (
        <ProjectPublications projectId={data.uuid} />
      )}
    </div>
  );
}
