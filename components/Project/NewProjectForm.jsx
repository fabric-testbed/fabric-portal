"use client";
import { useState } from "react";
import Joi from "joi";
import { useRouter } from "next/navigation";
import useForm from "@/lib/hooks/useForm";
import { toast } from "react-toastify";
import Link from "next/link";
import { Loader2, HelpCircle } from "lucide-react";
import { createProject } from "../../services/projectService";
import { default as portalData } from "../../services/portalData.json";

const labelStyle = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  fontSize: 12,
  fontWeight: 600,
  color: "var(--fp-ink)",
  marginBottom: 5,
};

const inputStyle = {
  width: "100%",
  height: 34,
  border: "1px solid var(--fp-border)",
  background: "var(--fp-surface)",
  padding: "0 10px",
  fontSize: 12,
  color: "var(--fp-ink-body)",
  outline: "none",
};

const textareaStyle = {
  ...inputStyle,
  height: 90,
  padding: "8px 10px",
  resize: "vertical",
};

const selectStyle = {
  ...inputStyle,
  appearance: "none",
  WebkitAppearance: "none",
  cursor: "pointer",
};

const errorStyle = {
  border: "1px solid var(--fp-gold-tint-border)",
  background: "var(--fp-gold-tint-fill)",
  padding: "6px 10px",
  fontSize: 11.5,
  color: "var(--fp-status-warning-fg)",
  marginTop: 4,
};

const ToastMessageWithLink = ({ newProject }) => (
  <div>
    <p style={{ margin: "0 0 6px" }}>Project created successfully.</p>
    <Link href={`/experiments/projects/${newProject.uuid}`}>
      <button
        style={{
          border: "1px solid var(--fp-blue)", color: "#fff", background: "#1A73B5",
          fontSize: 11, fontWeight: 600, padding: "4px 12px", cursor: "pointer",
        }}
      >
        View New Project
      </button>
    </Link>
  </div>
);

const schema = {
  uuid: Joi.string().allow(""),
  name: Joi.string().required().label("Name"),
  description: Joi.string().required().label("Description"),
  facility: Joi.string().required().label("Facility"),
  is_public: Joi.string().required().label("Public"),
  project_lead: Joi.string().required().label("Project Lead"),
  project_type: Joi.string().required().label("Project Type"),
};

const publicOptions = ["Yes", "No"];

export default function NewProjectForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const { data, errors, handleChange, handleSubmit } = useForm(
    {
      name: "",
      uuid: "",
      description: "",
      facility: portalData.defaultFacility,
      is_public: "Yes",
      project_lead: "",
      project_type: "research",
    },
    schema,
    null
  );

  const handleCreateProject = async () => {
    setIsLoading(true);
    try {
      toast.info("Creation request is in process. You'll receive a message when the project is successfully created.");
      const { data: res } = await createProject(data);
      const newProject = res.results[0];
      toast.success(<ToastMessageWithLink newProject={newProject} />, { autoClose: 10000 });
      router.push("/experiments/projects");
    } catch (err) {
      toast.error("Failed to create project.");
      setIsLoading(false);
      router.push("/experiments/projects");
    }
  };

  return (
    <div style={{ padding: "14px 18px 26px" }}>
      <h1 style={{ margin: "0 0 14px", fontSize: 19, fontWeight: 600, color: "var(--fp-ink)" }}>New Project</h1>

      <div style={{
        border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "10px 14px",
        fontSize: 12, color: "var(--fp-status-warning-fg)", marginBottom: 18,
      }}>
        New projects are <strong>NOT</strong> active when initially created. All new projects require review from FABRIC staff prior to activation.
      </div>

      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", padding: "18px 20px" }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Name */}
            <div>
              <label htmlFor="name" style={labelStyle}>Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={data.name}
                onChange={handleChange}
                style={inputStyle}
              />
              {errors.name && <div style={errorStyle}>{errors.name}</div>}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" style={labelStyle}>Description</label>
              <textarea
                id="description"
                name="description"
                value={data.description}
                onChange={handleChange}
                style={textareaStyle}
              />
              {errors.description && <div style={errorStyle}>{errors.description}</div>}
            </div>

            {/* Facility */}
            <div>
              <label htmlFor="facility" style={labelStyle}>Facility</label>
              <div style={{ position: "relative" }}>
                <select
                  id="facility"
                  name="facility"
                  value={data.facility}
                  onChange={handleChange}
                  style={selectStyle}
                >
                  {portalData.facilityOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", fontSize: 10, color: "var(--fp-faint)" }}>&#9660;</span>
              </div>
              {errors.facility && <div style={errorStyle}>{errors.facility}</div>}
            </div>

            {/* Public */}
            <div>
              <label htmlFor="is_public" style={labelStyle}>
                Public
                <span
                  style={{ position: "relative", display: "inline-flex" }}
                  onMouseEnter={() => setTooltipVisible(true)}
                  onMouseLeave={() => setTooltipVisible(false)}
                >
                  <HelpCircle size={14} color="#9BA3AE" style={{ cursor: "help" }} />
                  {tooltipVisible && (
                    <span style={{
                      position: "absolute", left: 20, top: -4,
                      background: "#2D3540", color: "#fff", fontSize: 11, padding: "5px 10px",
                      whiteSpace: "nowrap", zIndex: 10,
                    }}>
                      {portalData.helperText.publicProjectDescription}
                    </span>
                  )}
                </span>
              </label>
              <div style={{ position: "relative" }}>
                <select
                  id="is_public"
                  name="is_public"
                  value={data.is_public}
                  onChange={handleChange}
                  style={selectStyle}
                >
                  {publicOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", fontSize: 10, color: "var(--fp-faint)" }}>&#9660;</span>
              </div>
              {errors.is_public && <div style={errorStyle}>{errors.is_public}</div>}
            </div>

            {/* Project Lead */}
            <div>
              <label htmlFor="project_lead" style={labelStyle}>Project Lead</label>
              <input
                type="text"
                id="project_lead"
                name="project_lead"
                value={data.project_lead}
                onChange={handleChange}
                placeholder="Paste the user UUID here"
                style={{ ...inputStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5 }}
              />
              {errors.project_lead && <div style={errorStyle}>{errors.project_lead}</div>}
            </div>

            {/* Project Type */}
            <div>
              <label htmlFor="project_type" style={labelStyle}>Project Type</label>
              <input
                type="text"
                id="project_type"
                name="project_type"
                value={data.project_type}
                onChange={handleChange}
                disabled={true}
                style={{ ...inputStyle, background: "var(--fp-surface-alt)", color: "var(--fp-faint)", cursor: "not-allowed" }}
              />
              {errors.project_type && <div style={errorStyle}>{errors.project_type}</div>}
            </div>
          </div>
        </form>

        <button
          onClick={handleCreateProject}
          disabled={isLoading}
          style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            border: "1px solid var(--fp-blue)",
            color: "#fff", background: "#1A73B5",
            fontSize: 12, fontWeight: 600, padding: "0 16px", height: 34,
            cursor: isLoading ? "not-allowed" : "pointer",
            opacity: isLoading ? 0.7 : 1,
            marginTop: 18,
          }}
        >
          {isLoading && <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />}
          {isLoading ? "Creating..." : "Create Project"}
        </button>
      </section>
    </div>
  );
}
