"use client";
import { useState, useEffect } from "react";
import Joi from "joi";
import { default as portalData } from "../../services/portalData.json";
import useForm from "@/lib/hooks/useForm";
import AccountInfo from "./AccountInfo";
import OtherIdentity from "./OtherIdentity.jsx";
import { getCurrentUser, updatePeopleProfile, updatePeoplePreference } from "../../services/peopleService.js";
import { toast } from "react-toastify";
import { Loader2, Pencil, X } from "lucide-react";

const schema = {
  name: Joi.string().required().label("Name"),
  email: Joi.string().required().label("Preferred Email"),
  bio: Joi.string().allow("").label("Bio"),
  pronouns: Joi.string().allow("").label("Pronouns"),
  job: Joi.string().allow("").label("Job Title"),
  website: Joi.string().allow("").label("Website"),
  receive_promotional_email: Joi.string().required().label("Receive Promotional Email"),
  allOptions: Joi.array(),
  selectedOptions: Joi.array(),
};

const allOptions = [
  "show_email", "show_roles", "show_sshkeys", "show_bio",
  "show_pronouns", "show_job", "show_website", "show_other_identities"
];

const optionsDisplayMapping = {
  show_email: "Email",
  show_roles: "Roles",
  show_sshkeys: "SSH Keys",
  show_bio: "Bio",
  show_pronouns: "Pronouns",
  show_job: "Job Title",
  show_website: "Website",
  show_other_identities: "Other Identities",
};

const labelStyle = { display: "block", fontSize: 11, fontWeight: 600, color: "var(--fp-muted)", marginBottom: 5 };
const inputStyle = { width: "100%", height: 30, border: "1px solid var(--fp-border)", background: "var(--fp-surface)", fontSize: 12, color: "var(--fp-ink-body)", padding: "0 9px", outline: "none" };
const textareaStyle = { width: "100%", border: "1px solid var(--fp-border)", background: "var(--fp-surface)", fontSize: 12, color: "var(--fp-ink-body)", padding: "7px 9px", outline: "none", resize: "vertical" };
const selectStyle = { width: "100%", height: 30, border: "1px solid var(--fp-border)", background: "var(--fp-surface)", fontSize: 12, color: "var(--fp-ink-body)", padding: "0 7px" };
const sectionHeaderStyle = { display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderBottom: "1px solid var(--fp-border)", fontSize: 11.5, fontWeight: 600, letterSpacing: ".07em", textTransform: "uppercase", color: "var(--fp-ink)" };

const viewRowStyle = { display: "grid", gridTemplateColumns: "120px minmax(0, 1fr)", gap: "8px 12px", padding: "7px 0", borderBottom: "1px solid var(--fp-border-soft)" };
const viewLabelStyle = { fontSize: 12, color: "var(--fp-faint)", fontWeight: 500 };
const viewValueStyle = { fontSize: 12, color: "var(--fp-ink-body)", wordBreak: "break-word" };

export default function MyProfile() {
  const [user, setUser] = useState({ email: "", email_addresses: [] });
  const [otherIdentities, setOtherIdentities] = useState([]);
  const [showSpinner, setShowSpinner] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const { data, setData, errors, handleChange, handleSubmit, handleInputBoxCheck } = useForm(
    {
      name: "",
      email: "",
      bio: "",
      pronouns: "",
      job: "",
      website: "",
      receive_promotional_email: "Yes",
      allOptions,
      selectedOptions: [],
    },
    schema,
    null
  );

  useEffect(() => {
    async function loadUser() {
      try {
        const { data: res } = await getCurrentUser();
        const u = res.results[0];
        const profile = {
          name: u.name,
          email: u.email,
          bio: u.profile.bio,
          pronouns: u.profile.pronouns,
          job: u.profile.job,
          receive_promotional_email: u.receive_promotional_email ? "Yes" : "No",
          website: u.profile.website,
          allOptions,
          selectedOptions: Object.keys(u.profile.preferences)
            .filter(key => u.profile.preferences[key] && allOptions.includes(key))
            .concat(
              Object.keys(u.preferences).filter(key => u.preferences[key] && allOptions.includes(key))
            ),
        };
        setData(profile);
        setUser(u);
        setOtherIdentities(u.profile.other_identities);
      } catch (err) {
        toast.error("Failed to load user information. Please re-login.");
      }
    }
    loadUser();
  }, [setData]);

  const parsePreferences = () => {
    const preferenceType1 = ["show_email", "show_roles", "show_sshkeys"];
    const preferenceType2 = ["show_bio", "show_pronouns", "show_job", "show_website", "show_other_identities"];
    const preferences1 = {};
    const preferences2 = {};
    for (const option of preferenceType1) {
      preferences1[option] = data.selectedOptions.includes(option);
    }
    for (const option of preferenceType2) {
      preferences2[option] = data.selectedOptions.includes(option);
    }
    return [preferences1, preferences2];
  };

  const handleIdentityUpdate = (operation, identity) => {
    if (operation === "add") {
      setOtherIdentities(prev => [...prev, identity]);
    } else if (operation === "remove") {
      setOtherIdentities(prev =>
        prev.filter(i => JSON.stringify(i) !== JSON.stringify(identity))
      );
    }
  };

  const handleUpdateUser = async () => {
    setShowSpinner(true);
    try {
      const parsedPreferences = parsePreferences();
      await updatePeoplePreference(user.uuid, data, parsedPreferences[0]);
      await updatePeopleProfile(user.uuid, data, parsedPreferences[1], otherIdentities);
      const { data: res } = await getCurrentUser();
      const updatedUser = res.results[0];
      const profile = {
        name: updatedUser.name,
        email: updatedUser.email,
        receive_promotional_email: updatedUser.receive_promotional_email ? "Yes" : "No",
        bio: updatedUser.profile.bio,
        pronouns: updatedUser.profile.pronouns,
        job: updatedUser.profile.job,
        website: updatedUser.profile.website,
        allOptions,
        selectedOptions: Object.keys(updatedUser.profile.preferences)
          .filter(key => updatedUser.profile.preferences[key] && allOptions.includes(key))
          .concat(
            Object.keys(updatedUser.preferences).filter(key => updatedUser.preferences[key] && allOptions.includes(key))
          ),
      };
      setData(profile);
      setUser(updatedUser);
      setShowSpinner(false);
      setEditMode(false);
      toast.success("You've successfully updated profile.");
    } catch (err) {
      setShowSpinner(false);
      toast.error("Failed to update user profile. Please try again.");
    }
  };

  const profileFields = [
    { name: "name", label: "Name", type: "input" },
    { name: "email", label: "Preferred Email", type: "select", options: user.email_addresses },
    { name: "pronouns", label: "Pronouns", type: "input" },
    { name: "job", label: "Job Title", type: "input" },
    { name: "website", label: "Website", type: "input" },
  ];

  const visiblePrefs = data.selectedOptions
    .filter(o => allOptions.includes(o))
    .map(o => optionsDisplayMapping[o]);

  return (
    <div>
      {/* Page-level Edit / Save bar */}
      {!editMode && (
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
      {editMode && (
        <div style={{
          position: "sticky", top: 0, zIndex: 20,
          display: "flex", alignItems: "center", gap: 10,
          background: "var(--fp-gold-tint-fill)", borderBottom: "2px solid #F5C518",
          padding: "8px 14px", marginBottom: 10,
        }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--fp-status-warning-fg)" }}>
            Editing — remember to save your changes
          </span>
          <div style={{ flex: 1 }} />
          <button
            type="button"
            onClick={() => {
              const u = user;
              setData({
                name: u.name,
                email: u.email,
                bio: u.profile.bio,
                pronouns: u.profile.pronouns,
                job: u.profile.job,
                receive_promotional_email: u.receive_promotional_email ? "Yes" : "No",
                website: u.profile.website,
                allOptions,
                selectedOptions: Object.keys(u.profile.preferences)
                  .filter(key => u.profile.preferences[key] && allOptions.includes(key))
                  .concat(
                    Object.keys(u.preferences).filter(key => u.preferences[key] && allOptions.includes(key))
                  ),
              });
              setOtherIdentities(u.profile.other_identities);
              setEditMode(false);
            }}
            style={{
              display: "inline-flex", alignItems: "center", gap: 4,
              background: "var(--fp-surface)", color: "var(--fp-muted)", border: "1px solid var(--fp-border)",
              fontSize: 12, fontWeight: 600, padding: "5px 14px", cursor: "pointer",
            }}
          >
            <X size={12} /> Cancel
          </button>
          <button
            onClick={handleUpdateUser}
            disabled={showSpinner}
            type="button"
            style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              background: showSpinner ? "var(--fp-border)" : "#1A73B5",
              color: showSpinner ? "var(--fp-faint)" : "#fff", border: "none",
              fontSize: 12, fontWeight: 600, padding: "5px 16px",
              cursor: showSpinner ? "not-allowed" : "pointer",
            }}
          >
            {showSpinner && <Loader2 size={13} className="spin-icon" />}
            {showSpinner ? "Saving..." : "Save"}
          </button>
        </div>
      )}

      <div style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 1fr)",
        gap: 12,
        alignItems: "start",
      }}>
        {/* Left column: Profile + Other Identities */}
        <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
          <div style={sectionHeaderStyle}>
            <span>Profile</span>
            <div style={{ flex: 1 }} />
            <a
              href={portalData.learnArticles.guideToOtherIdentities}
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: 11, fontWeight: 500, color: "var(--fp-blue)", textTransform: "none", letterSpacing: "normal" }}
            >
              User Guide
            </a>
          </div>

          {/* ── View mode ── */}
          {!editMode && (
            <div style={{ padding: "6px 14px 14px" }}>
              {profileFields.map((field) => (
                <div key={field.name} style={viewRowStyle}>
                  <span style={viewLabelStyle}>{field.label}</span>
                  <span style={viewValueStyle}>{data[field.name] || "—"}</span>
                </div>
              ))}
              <div style={viewRowStyle}>
                <span style={viewLabelStyle}>Bio</span>
                <span style={{ ...viewValueStyle, whiteSpace: "pre-wrap" }}>{data.bio || "—"}</span>
              </div>
              <div style={viewRowStyle}>
                <span style={viewLabelStyle}>Promo Email</span>
                <span style={viewValueStyle}>{data.receive_promotional_email}</span>
              </div>
              <div style={viewRowStyle}>
                <span style={viewLabelStyle}>Visible to others</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {visiblePrefs.length > 0 ? visiblePrefs.map((p) => (
                    <span key={p} style={{ fontSize: 10.5, color: "var(--fp-blue)", background: "var(--fp-blue-tint-fill)", padding: "2px 7px", whiteSpace: "nowrap" }}>{p}</span>
                  )) : (
                    <span style={{ fontSize: 12, color: "var(--fp-faint)" }}>None</span>
                  )}
                </div>
              </div>
              {/* Other Identities (read-only) */}
              <div style={{ marginTop: 6, paddingTop: 10, borderTop: "1px solid var(--fp-border)" }}>
                <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fp-faint)", marginBottom: 8 }}>
                  Other Identities
                </div>
                <OtherIdentity
                  other_identities={otherIdentities}
                  onIdentityUpdate={handleIdentityUpdate}
                  editMode={false}
                />
              </div>
            </div>
          )}

          {/* ── Edit mode ── */}
          {editMode && (
            <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
              {profileFields.map((field) => (
                <label key={field.name} style={{ display: "block" }}>
                  <span style={labelStyle}>{field.label}</span>
                  {field.type === "select" ? (
                    <select
                      name={field.name}
                      value={data[field.name]}
                      onChange={handleChange}
                      style={selectStyle}
                    >
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      name={field.name}
                      value={data[field.name]}
                      onChange={handleChange}
                      style={inputStyle}
                    />
                  )}
                  {errors[field.name] && (
                    <div style={{ fontSize: 11, color: "#D9534F", marginTop: 3 }}>{errors[field.name]}</div>
                  )}
                </label>
              ))}
              <label style={{ display: "block" }}>
                <span style={labelStyle}>Bio</span>
                <textarea
                  name="bio"
                  value={data.bio}
                  onChange={handleChange}
                  rows={2}
                  style={textareaStyle}
                />
              </label>
              <label style={{ display: "block" }}>
                <span style={labelStyle}>Receive Promotional Email</span>
                <select
                  name="receive_promotional_email"
                  value={data.receive_promotional_email}
                  onChange={handleChange}
                  style={selectStyle}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </label>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 600, color: "var(--fp-muted)", marginBottom: 6 }}>
                  <span>Privacy Preferences</span>
                  <span style={{ fontSize: 10.5, color: "var(--fp-faint)" }}>— what other users can see</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {allOptions.map((option) => {
                    const checked = data.selectedOptions.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleInputBoxCheck(option)}
                        style={{
                          display: "flex", alignItems: "center", gap: 6,
                          background: "transparent",
                          border: "1px solid " + (checked ? "var(--fp-blue)" : "var(--fp-border)"),
                          padding: "4px 8px", fontSize: 11,
                          color: checked ? "var(--fp-blue)" : "var(--fp-muted)", cursor: "pointer",
                        }}
                      >
                        <span style={{
                          width: 12, height: 12, display: "flex", alignItems: "center", justifyContent: "center",
                          border: "1px solid " + (checked ? "var(--fp-blue)" : "var(--fp-border)"),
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
              {/* Other Identities (editable) */}
              <div style={{ marginTop: 4, paddingTop: 10, borderTop: "1px solid var(--fp-border)" }}>
                <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--fp-faint)", marginBottom: 8 }}>
                  Other Identities
                </div>
                <OtherIdentity
                  other_identities={otherIdentities}
                  onIdentityUpdate={handleIdentityUpdate}
                  editMode={true}
                />
              </div>
            </div>
          )}
        </section>

        {/* Right column: Account Identifiers */}
        <AccountInfo user={user} />
      </div>
    </div>
  );
}
