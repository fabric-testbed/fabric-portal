import React, { useState } from "react";
import { toast } from "react-toastify";
import { getPeople } from "../../../services/peopleService";
import Dropfile from "../../common/Dropfile";
import SpinnerWithText from "../../common/SpinnerWithText";
import { Search, AlertTriangle, Plus, Check, X } from "lucide-react";

const sectionHeader = {
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
};

const AddPersonnel = ({ personnelType, users, onUpdateUsers }) => {
  const [showSpinner, setShowSpinner] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [warningMessage, setWarningMessage] = useState("");
  const [searchCompleted, setSearchCompleted] = useState(false);
  const [usersFailedToFind, setUsersFailedToFind] = useState([]);
  const [usersToAdd, setUsersToAdd] = useState([]);
  const [addMode, setAddMode] = useState("search");

  const handleDeleteUser = (userToDelete) => {
    setUsersToAdd(usersToAdd.filter(u => u.name !== userToDelete));
  };

  const handleInputChange = (input) => {
    setSearchInput(input);
    setWarningMessage("");
  };

  const handleSearch = async (value) => {
    try {
      if (value.length > 3) {
        const { data: res } = await getPeople(value, false);
        if (res.results.length === 0) {
          setSearchResults([]);
          setWarningMessage("No users found. Please update your search query and try again.");
        } else {
          setSearchResults(res.results);
          setWarningMessage("");
        }
      } else {
        setSearchResults([]);
        setWarningMessage("Please enter at least 4 letters to search.");
      }
    } catch (err) {
      toast.error("Cannot find the user. Please check your input to search by name or email address.");
      setSearchResults([]);
    }
  };

  const raiseInputKeyDown = (e) => {
    if (e.key === "Enter" && e.target.value) {
      handleSearch(e.target.value);
    }
  };

  const checkUserExist = (user, existingUsers) => {
    return existingUsers.some(u => u.uuid === user.uuid);
  };

  const handleAddUser = (newUser) => {
    if (checkUserExist(newUser, users)) {
      toast.warning(`${newUser.name} already exists in ${personnelType}.`);
    } else {
      setUsersToAdd([...usersToAdd, newUser]);
    }
    setSearchInput("");
    setSearchResults([]);
  };

  const handleSearchMembers = async (members) => {
    setShowSpinner(true);
    const foundUsersToAdd = [];
    const foundUsersFailedToFind = [];
    for (const memberStr of members) {
      const email = memberStr && memberStr.split(",")[0].trim().replace(/\s/g, "");
      try {
        const { data: res } = await getPeople(email, true);
        if (res.results[0]) {
          const memberToAdd = res.results[0];
          if (checkUserExist(memberToAdd, users)) {
            toast.warning(`${memberToAdd.name} already exists in ${personnelType}.`);
          } else {
            foundUsersToAdd.push(memberToAdd);
          }
        } else {
          foundUsersFailedToFind.push(memberStr);
        }
      } catch (err) {
        console.log(err);
      }
    }

    setUsersToAdd(foundUsersToAdd);
    setUsersFailedToFind(foundUsersFailedToFind);
    setSearchCompleted(true);
    setShowSpinner(false);
  };

  const handleFileDrop = (membersStr) => {
    try {
      const members = membersStr && membersStr.split(/\r?\n/);
      if (members.length <= 300) {
        handleSearchMembers(members);
      } else {
        toast.error("Please upload at most 300 users (300 rows for the CSV file) at a time.");
      }
    } catch (err) {
      toast.error("Failed to gather members' data from the CSV file. Please check if your file meets the format requirements.");
    }
  };

  const getIDs = (usersList) => usersList.map(user => user.uuid);

  const modeTabStyle = (isActive) => ({
    background: "transparent",
    border: "none",
    borderBottom: isActive ? "2px solid var(--fp-blue)" : "2px solid transparent",
    color: isActive ? "var(--fp-ink)" : "var(--fp-muted)",
    fontSize: 12,
    fontWeight: isActive ? 600 : 400,
    padding: "6px 12px",
    cursor: "pointer",
  });

  return (
    <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
      <div style={{
        padding: "10px 14px",
        borderBottom: "1px solid var(--fp-border)",
        background: "var(--fp-surface-alt)",
      }}>
        <span style={sectionHeader}>Add {personnelType}</span>
      </div>
      <div style={{ padding: "14px" }}>
        {/* Search input for Project Owners */}
        {personnelType === "Project Owners" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 6, flex: "1 1 0", minWidth: 0,
                height: 34, border: "1px solid var(--fp-border)", borderRight: 0, background: "var(--fp-surface)", padding: "0 10px",
              }}>
                <input
                  type="text"
                  value={searchInput}
                  placeholder={`Search by name/email (at least 4 letters) or UUID to add ${personnelType}...`}
                  onChange={(e) => handleInputChange(e.currentTarget.value)}
                  onKeyDown={raiseInputKeyDown}
                  style={{ flex: "1 1 0", minWidth: 0, border: 0, outline: "none", fontSize: 12, color: "var(--fp-ink-body)", background: "transparent" }}
                />
              </div>
              <button
                onClick={() => handleSearch(searchInput)}
                style={{
                  background: "var(--fp-surface)", border: "1px solid var(--fp-blue)", color: "var(--fp-blue)",
                  fontSize: 12, fontWeight: 600, padding: "0 12px", height: 34, cursor: "pointer",
                  display: "flex", alignItems: "center",
                }}
              >
                <Search size={14} />
              </button>
            </div>
            {warningMessage && (
              <div style={{ border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "8px 12px", fontSize: 12, color: "var(--fp-status-warning-fg)" }}>
                {warningMessage}
              </div>
            )}
            {searchResults.length > 0 && (
              <div style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", maxHeight: 200, overflowY: "auto" }}>
                {searchResults.map((user, index) => (
                  <div
                    key={`search-user-result-${index}`}
                    style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      padding: "8px 12px", borderBottom: "1px solid var(--fp-border-soft)", fontSize: 12, color: "var(--fp-ink-body)",
                    }}
                  >
                    <span>{user.email ? `${user.name} (${user.email})` : user.name}</span>
                    <button
                      onClick={() => handleAddUser(user)}
                      style={{
                        border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
                        fontSize: 11, padding: "2px 8px", cursor: "pointer", display: "flex", alignItems: "center",
                      }}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search / Batch Upload for Project Members */}
        {personnelType === "Project Members" && (
          <div>
            <div style={{ display: "flex", gap: 2, borderBottom: "1px solid var(--fp-border)", marginBottom: 12 }}>
              <button onClick={() => setAddMode("search")} style={modeTabStyle(addMode === "search")}>Search</button>
              <button onClick={() => setAddMode("batch")} style={modeTabStyle(addMode === "batch")}>Batch Upload</button>
            </div>

            {addMode === "search" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex" }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 6, flex: "1 1 0", minWidth: 0,
                    height: 34, border: "1px solid var(--fp-border)", borderRight: 0, background: "var(--fp-surface)", padding: "0 10px",
                  }}>
                    <input
                      type="text"
                      value={searchInput}
                      placeholder={`Search by name/email (at least 4 letters) or UUID to add ${personnelType}...`}
                      onChange={(e) => handleInputChange(e.currentTarget.value)}
                      onKeyDown={raiseInputKeyDown}
                      style={{ flex: "1 1 0", minWidth: 0, border: 0, outline: "none", fontSize: 12, color: "var(--fp-ink-body)", background: "transparent" }}
                    />
                  </div>
                  <button
                    onClick={() => handleSearch(searchInput)}
                    style={{
                      background: "#1A73B5", border: "1px solid var(--fp-blue)", color: "#fff",
                      fontSize: 12, fontWeight: 600, padding: "0 12px", height: 34, cursor: "pointer",
                      display: "flex", alignItems: "center",
                    }}
                  >
                    <Search size={14} />
                  </button>
                </div>
                {warningMessage && (
                  <div style={{ border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "8px 12px", fontSize: 12, color: "var(--fp-status-warning-fg)" }}>
                    {warningMessage}
                  </div>
                )}
                {searchResults.length > 0 && (
                  <div style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", maxHeight: 200, overflowY: "auto" }}>
                    {searchResults.map((user, index) => (
                      <div
                        key={`search-user-result-${index}`}
                        style={{
                          display: "flex", justifyContent: "space-between", alignItems: "center",
                          padding: "8px 12px", borderBottom: "1px solid var(--fp-border-soft)", fontSize: 12, color: "var(--fp-ink-body)",
                        }}
                      >
                        <span>{user.email ? `${user.name} (${user.email})` : user.name}</span>
                        <button
                          onClick={() => handleAddUser(user)}
                          style={{
                            border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
                            fontSize: 11, padding: "2px 8px", cursor: "pointer", display: "flex", alignItems: "center",
                          }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {addMode === "batch" && (
              <div>
                {!searchCompleted && !showSpinner && (
                  <div style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface-alt)", padding: 12, marginBottom: 8 }}>
                    <Dropfile
                      onFileDrop={handleFileDrop}
                      accept={{ 'text/csv': [".csv"] }}
                      acceptFormat={"csv"}
                      textStr={"Click to select or drag & drop CSV file (with user email as the first column). [Max: 300 rows]"}
                    />
                  </div>
                )}
                {showSpinner && !searchCompleted && <SpinnerWithText text={"Uploading users..."} />}
                {usersFailedToFind.length > 0 && (
                  <div style={{
                    border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)", padding: "10px 14px",
                    fontSize: 12, color: "var(--fp-status-warning-fg)", maxHeight: 200, overflowY: "auto", marginBottom: 8,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                      <AlertTriangle size={14} />
                      <span>We couldn&apos;t find the users below. Please make sure: 1. email is the first column; 2. name and email are correct; 3. users have enrolled as active FABRIC users.</span>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {usersFailedToFind.map((memberStr, index) => (
                        <li key={`failed-${index}`} style={{ fontSize: 11.5 }}>{memberStr}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Success message after batch upload */}
        {searchCompleted && !showSpinner && (
          <div style={{
            border: "1px solid var(--fp-status-success-bg)", background: "var(--fp-status-success-bg)", padding: "9px 12px",
            fontSize: 12, color: "var(--fp-status-success-fg)", display: "flex", alignItems: "center", gap: 6, marginTop: 8,
          }}>
            <Check size={14} />
            Users below are uploaded successfully! Please click the <strong style={{ margin: "0 3px" }}>Add</strong> button to complete adding to project members.
          </div>
        )}

        {/* Users to add tags */}
        {usersToAdd.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {usersToAdd.map((user, index) => (
              <span
                key={`user-to-add-${index}`}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  background: "var(--fp-blue-tint-fill)", border: "1px solid var(--fp-blue-tint-border)",
                  padding: "4px 8px", fontSize: 11.5, color: "var(--fp-ink)",
                }}
              >
                {user.email ? `${user.name} (${user.email})` : user.name}
                <X
                  size={12}
                  style={{ cursor: "pointer", color: "var(--fp-faint)" }}
                  onClick={() => handleDeleteUser(user.name)}
                />
              </span>
            ))}
          </div>
        )}

        {/* Add button */}
        <button
          onClick={() => onUpdateUsers(personnelType, getIDs(usersToAdd), "add")}
          disabled={usersToAdd.length === 0}
          style={{
            display: "inline-flex", alignItems: "center",
            border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
            fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
            cursor: usersToAdd.length === 0 ? "not-allowed" : "pointer",
            opacity: usersToAdd.length === 0 ? 0.5 : 1,
            marginTop: 12,
          }}
        >
          Add to {personnelType}
        </button>
      </div>
    </section>
  );
};

export default AddPersonnel;
