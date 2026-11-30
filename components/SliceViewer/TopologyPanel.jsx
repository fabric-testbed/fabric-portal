import React, { useState } from "react";
import Select from "react-select";
import SideNodes from "./SideNodes";
import SideLinks from "./SideLinks";
import SingleComponent from "./SingleComponent";
import Dropfile from "../common/Dropfile";
import validator from "@/lib/slices/sliceValidator";
import { Plus, ArrowLeft, Info } from "lucide-react";
import { default as portalData } from "../../services/portalData.json";

const sectionHeader = {
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: ".06em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
  padding: "6px 12px",
  borderBottom: "1px solid var(--fp-border)",
  background: "var(--fp-surface-alt)",
};

const sectionBody = {
  padding: "8px 12px",
};

const labelStyle = {
  fontSize: 12,
  fontWeight: 500,
  color: "var(--fp-ink)",
  marginBottom: 2,
  display: "block",
};

const inputStyle = {
  width: "100%",
  height: 32,
  border: "1px solid var(--fp-border)",
  padding: "0 8px",
  fontSize: 12,
  color: "var(--fp-ink-body)",
  outline: "none",
  background: "var(--fp-surface)",
};

const disabledInputStyle = {
  ...inputStyle,
  background: "var(--fp-surface-alt)",
  color: "var(--fp-muted)",
  cursor: "not-allowed",
};

const alertStyle = {
  fontSize: 12,
  color: "var(--fp-status-warning-fg)",
  background: "var(--fp-gold-tint-fill)",
  border: "1px solid var(--fp-gold-tint-border)",
  padding: "6px 10px",
  margin: "6px 0",
};

const btnUpdate = {
  border: "1px solid #1E7A45",
  color: "#fff",
  background: "#1E7A45",
  fontSize: 11,
  fontWeight: 600,
  padding: "0 14px",
  height: 32,
  cursor: "pointer",
};

const btnDelete = {
  border: "1px solid #D9534F",
  color: "#fff",
  background: "#D9534F",
  fontSize: 11,
  fontWeight: 600,
  padding: "0 14px",
  height: 32,
  cursor: "pointer",
};

const btnSelect = {
  border: "1px solid #1E7A45",
  color: "#fff",
  background: "#1E7A45",
  fontSize: 11,
  fontWeight: 600,
  padding: "0 14px",
  height: 32,
  cursor: "pointer",
};

const nodeDropdownStyles = {
  control: (base) => ({
    ...base,
    minHeight: 32,
    height: 32,
    fontSize: 12,
    borderColor: "var(--fp-border)",
    borderRadius: 0,
    boxShadow: "none",
    flex: 1,
    "&:hover": { borderColor: "var(--fp-blue)" },
  }),
  valueContainer: (base) => ({ ...base, padding: "0 8px" }),
  input: (base) => ({ ...base, margin: 0, padding: 0, caretColor: "transparent" }),
  indicatorsContainer: (base) => ({ ...base, height: 32 }),
  option: (base, state) => ({
    ...base,
    fontSize: 12,
    padding: "6px 10px",
    backgroundColor: state.isSelected ? "#1A73B5" : state.isFocused ? "var(--fp-blue-tint-fill)" : "var(--fp-surface)",
    color: state.isSelected ? "#fff" : "var(--fp-ink-body)",
  }),
  menu: (base) => ({ ...base, borderRadius: 0, zIndex: 10 }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
};

function parseCapacities(caps) {
  if (!caps) return { core: 0, ram: 0, disk: 0 };
  if (typeof caps === "object") return caps;
  try { return JSON.parse(caps); } catch { return { core: 0, ram: 0, disk: 0 }; }
}

/* ── Edit Panel (keyed by node id to reset state on node change) ── */
function EditPanel({ selectedData, nodes, links, selectedCPs, onVMUpdate, onNodeDelete, onSingleComponentAdd, onConnectionPointSelect, onClearSelection }) {
  const [nodeName, setNodeName] = useState("");
  const [isNameChanged, setIsNameChanged] = useState(false);
  const [core, setCore] = useState(0);
  const [isCoreChanged, setIsCoreChanged] = useState(false);
  const [ram, setRam] = useState(0);
  const [isRamChanged, setIsRamChanged] = useState(false);
  const [disk, setDisk] = useState(0);
  const [isDiskChanged, setIsDiskChanged] = useState(false);
  const [BootScript, setBootScript] = useState("");
  const [isBootScriptChanged, setIsBootScriptChanged] = useState(false);
  const [validationResult, setValidationResult] = useState({ isValid: true, message: "" });

  const handleNameChange = (e) => {
    const name = e.target.value;
    const result = validator.validateDetailForm("name", name, selectedData.id, nodes);
    setNodeName(name);
    setValidationResult(result);
    setIsNameChanged(true);
  };

  const handleCoreChange = (e) => {
    const val = Number(e.target.value);
    const result = validator.validateDetailForm("capacity", val);
    setCore(val);
    setValidationResult(result);
    setIsCoreChanged(true);
  };

  const handleRamChange = (e) => {
    const val = Number(e.target.value);
    const result = validator.validateDetailForm("capacity", val);
    setRam(val);
    setValidationResult(result);
    setIsRamChanged(true);
  };

  const handleDiskChange = (e) => {
    const val = Number(e.target.value);
    const result = validator.validateDetailForm("capacity", val);
    setDisk(val);
    setValidationResult(result);
    setIsDiskChanged(true);
  };

  const handleBootScriptChange = (e) => {
    setBootScript(e.target.value);
    setIsBootScriptChanged(true);
  };

  const handleVMUpdate = (e) => {
    e.preventDefault();
    const newName = isNameChanged ? nodeName : selectedData.properties.name;
    const newCore = isCoreChanged ? core : parseCapacities(selectedData.capacities).core;
    const newRam = isRamChanged ? ram : parseCapacities(selectedData.capacities).ram;
    const newDisk = isDiskChanged ? disk : parseCapacities(selectedData.capacities).disk;
    const newBootScript = isBootScriptChanged ? BootScript : selectedData.BootScript;
    const capacities = JSON.stringify({ core: newCore, ram: newRam, disk: newDisk });
    onVMUpdate({ vm_id: selectedData.id, new_name: newName, new_capacities: capacities, new_boot_script: newBootScript });
  };

  const isCPAvailable = () => {
    const cp_id = parseInt(selectedData.id);
    for (const link of links) {
      if (link.source === cp_id) return false;
    }
    if (selectedCPs.length === 0) return true;
    for (const cp of selectedCPs) {
      if (cp_id === parseInt(cp.id)) return false;
    }
    return true;
  };

  const handleSelectCP = () => {
    onConnectionPointSelect(selectedData);
    onClearSelection();
  };

  const handleNodeDeleteAndClear = () => {
    onNodeDelete(selectedData);
  };

  const getVMComponents = () => {
    const vm_component_ids = [];
    for (const link of links) {
      if (link.Class === "has" && link.source === parseInt(selectedData.id)) {
        vm_component_ids.push(link.target);
      }
    }
    const vm_components = [];
    for (const compo_id of vm_component_ids) {
      const node = nodes.filter(n => n.id === compo_id)[0];
      if (node) vm_components.push({ type: node.Type, name: node.Name, model: node.Model });
    }
    return vm_components;
  };

  const p = selectedData.properties;

  return (
    <div style={{ padding: 0 }}>
      {/* CompositeNode (Site) */}
      {p.class === "CompositeNode" && (
        <div style={{ padding: "10px 12px" }}>
          <label style={labelStyle}>Site Name</label>
          <input type="text" style={disabledInputStyle} defaultValue={p.name} disabled />
        </div>
      )}

      {/* VM */}
      {p.type === "VM" && (
        <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div>
            <label style={labelStyle}>VM Name</label>
            <input type="text" style={inputStyle} defaultValue={p.name} onChange={handleNameChange} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            <div>
              <label style={labelStyle}>Cores</label>
              <input type="number" style={inputStyle} defaultValue={parseCapacities(selectedData.capacities).core} onChange={handleCoreChange} />
            </div>
            <div>
              <label style={labelStyle}>RAM (GB)</label>
              <input type="number" style={inputStyle} defaultValue={parseCapacities(selectedData.capacities).ram} onChange={handleRamChange} />
            </div>
            <div>
              <label style={labelStyle}>Disk (GB)</label>
              <input type="number" style={inputStyle} defaultValue={parseCapacities(selectedData.capacities).disk} onChange={handleDiskChange} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Boot Script (optional)</label>
            <textarea
              style={{ ...inputStyle, height: "auto", padding: "6px 8px", resize: "vertical" }}
              rows="2"
              defaultValue={selectedData.BootScript}
              onChange={handleBootScriptChange}
            />
          </div>
          {!validationResult.isValid && validationResult.message !== "" && (
            <div style={alertStyle}>{validationResult.message}</div>
          )}
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              disabled={!validationResult.isValid}
              onClick={handleVMUpdate}
              style={{ ...btnUpdate, opacity: validationResult.isValid ? 1 : 0.5, cursor: validationResult.isValid ? "pointer" : "not-allowed" }}
            >
              Update
            </button>
            <button type="button" onClick={handleNodeDeleteAndClear} style={btnDelete}>Delete</button>
          </div>
          <div style={{ borderTop: "1px solid var(--fp-border)", paddingTop: 8 }}>
            <SingleComponent
              addedComponents={getVMComponents()}
              onSliceComponentAdd={(data) => onSingleComponentAdd(data)}
            />
            {getVMComponents().length > 0 && (
              <div style={{ marginTop: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--fp-ink)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>
                  Attached Components:
                </div>
                {getVMComponents().map((c) => (
                  <div key={c.name} style={{
                    fontSize: 12, padding: "4px 8px", background: "var(--fp-blue-tint-fill)",
                    border: "1px solid var(--fp-blue-tint-border)", marginBottom: 4,
                  }}>
                    {c.name} ({c.type} — {c.model})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Facility */}
      {p.type === "Facility" && (
        <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div>
            <label style={labelStyle}>Facility Name</label>
            <input type="text" style={disabledInputStyle} defaultValue={p.name} disabled />
          </div>
          <div>
            <button type="button" onClick={handleNodeDeleteAndClear} style={btnDelete}>Delete</button>
          </div>
        </div>
      )}

      {/* Switch */}
      {p.type === "Switch" && (
        <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div>
            <label style={labelStyle}>Switch Name</label>
            <input type="text" style={disabledInputStyle} defaultValue={p.name} disabled />
          </div>
          <div>
            <button type="button" onClick={handleNodeDeleteAndClear} style={btnDelete}>Delete</button>
          </div>
        </div>
      )}

      {/* Component */}
      {p.class === "Component" && (
        <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <label style={labelStyle}>Component Name</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.name} disabled />
            </div>
            <div>
              <label style={labelStyle}>Type</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.type} disabled />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <label style={labelStyle}>Model</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.model} disabled />
            </div>
            <div>
              <label style={labelStyle}>Detail</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.detail} disabled />
            </div>
          </div>
          <div>
            <button type="button" onClick={handleNodeDeleteAndClear} style={btnDelete}>Delete</button>
          </div>
        </div>
      )}

      {/* ConnectionPoint */}
      {p.class === "ConnectionPoint" && (
        <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <label style={labelStyle}>Connection Point Name</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.name} disabled />
            </div>
            <div>
              <label style={labelStyle}>Type</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.type} disabled />
            </div>
          </div>
          <div>
            {isCPAvailable() ? (
              <button type="button" onClick={handleSelectCP} style={btnSelect}>Select</button>
            ) : (
              <div style={{ fontSize: 12, color: "var(--fp-muted)" }}>
                <Info size={14} style={{ marginRight: 4 }} />
                This connection point is already in use.
              </div>
            )}
          </div>
        </div>
      )}

      {/* NetworkService */}
      {p.class === "NetworkService" && p.type !== "VLAN" && (
        <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <label style={labelStyle}>Network Service Name</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.name} disabled />
            </div>
            <div>
              <label style={labelStyle}>Type</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.type} disabled />
            </div>
          </div>
          <div>
            <button type="button" onClick={handleNodeDeleteAndClear} style={btnDelete}>Delete</button>
          </div>
        </div>
      )}

      {/* VLAN */}
      {p.type === "VLAN" && (
        <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <label style={labelStyle}>VLAN Name</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.name} disabled />
            </div>
            <div>
              <label style={labelStyle}>Type</label>
              <input type="text" style={disabledInputStyle} defaultValue={p.type} disabled />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Main TopologyPanel ── */
export default function TopologyPanel({
  resources,
  nodes,
  links,
  projectTags,
  facilityPorts,
  selectedCPs,
  showResourceSpinner,
  onVMAdd,
  onFacilityAdd,
  onSwitchAdd,
  onLinkAdd,
  onCPRemove,
  onJsonUpload,
  selectedData,
  onNodeSelect,
  onClearSelection,
  onVMUpdate,
  onFPUpdate,
  onNodeDelete,
  onSingleComponentAdd,
  onConnectionPointSelect,
}) {
  const isEditMode = selectedData && selectedData.properties;

  const getNodeOptions = () => {
    const options = [];
    for (const node of nodes) {
      if (["VM", "Facility", "Switch"].includes(node.Type)) {
        options.push({ value: String(node.id), label: `${node.Name} (${node.Type})` });
      }
      if (node.Class === "Component") {
        options.push({ value: String(node.id), label: `${node.Name} (${node.Type})` });
      }
      if (node.Class === "NetworkService" && !["OVS", "VLAN"].includes(node.Type)) {
        options.push({ value: String(node.id), label: `${node.Name} (${node.Type})` });
      }
    }
    return options;
  };

  const handleDropdownSelect = (option) => {
    if (!option) {
      onClearSelection();
      return;
    }
    const nodeId = parseInt(option.value);
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const data = {
        id: String(node.id),
        properties: {
          id: node.id,
          name: node.Name,
          type: node.Type,
          class: node.Class,
          model: node.Model,
          detail: node.Detail,
        },
        capacities: node.Capacities,
        BootScript: node.BootScript,
      };
      onNodeSelect(data);
    }
  };

  const currentDropdownValue = isEditMode
    ? { value: String(selectedData.id), label: `${selectedData.properties.name} (${selectedData.properties.type || selectedData.properties.class})` }
    : null;

  return (
    <>
      {/* Node selector bar */}
      {nodes.length > 0 && (
        <div style={{
          display: "flex", gap: 6, padding: "8px 12px",
          borderBottom: "1px solid var(--fp-border)", background: "var(--fp-surface-alt)",
          alignItems: "center", flexShrink: 0,
        }}>
          <div style={{ flex: 1 }}>
            <Select
              value={currentDropdownValue}
              options={getNodeOptions()}
              onChange={handleDropdownSelect}
              isClearable
              placeholder="Select or click a node to edit..."
              styles={nodeDropdownStyles}
              menuPortalTarget={typeof document !== "undefined" ? document.body : null}
            />
          </div>
          {isEditMode && (
            <button
              type="button"
              onClick={onClearSelection}
              style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                border: "none", color: "#fff", background: "#1A73B5",
                fontSize: 11, fontWeight: 600, padding: "0 12px", height: 32,
                cursor: "pointer", whiteSpace: "nowrap",
              }}
            >
              <ArrowLeft size={13} /> Back to Builder
            </button>
          )}
        </div>
      )}

      {/* ADD MODE */}
      {!isEditMode && (
        <>
          {nodes.length === 0 && (
            <div style={sectionBody}>
              <Dropfile
                onFileDrop={onJsonUpload}
                accept={{ "application/json": [] }}
                acceptFormat="json"
                textStr="Click to select or drag & drop your slice topology JSON file here."
              />
            </div>
          )}

          <section style={{ background: "var(--fp-surface)" }}>
            <a
              href={portalData.learnArticles.guideToSliceBuilderSections["step2"]}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "none" }}
            >
              <div style={sectionHeader}>Add Nodes</div>
            </a>
            <div style={sectionBody}>
              {showResourceSpinner && (
                <div style={{ fontSize: 12, color: "var(--fp-muted)" }}>Loading site resources...</div>
              )}
              {!showResourceSpinner && (
                <SideNodes
                  resources={resources}
                  nodes={nodes}
                  onVMAdd={onVMAdd}
                  onFacilityAdd={onFacilityAdd}
                  onSwitchAdd={onSwitchAdd}
                  projectTags={projectTags}
                  facilityPorts={facilityPorts}
                />
              )}
            </div>
          </section>

          <section style={{ background: "var(--fp-surface)" }}>
            <a
              href={portalData.learnArticles.guideToSliceBuilderSections["step3"]}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "none" }}
            >
              <div style={sectionHeader}>Add Network Service</div>
            </a>
            <div style={sectionBody}>
              <SideLinks
                nodes={nodes}
                selectedCPs={selectedCPs}
                onLinkAdd={onLinkAdd}
                onCPRemove={onCPRemove}
              />
            </div>
          </section>
        </>
      )}

      {/* EDIT MODE — key resets all internal state when node changes */}
      {isEditMode && (
        <EditPanel
          key={`${selectedData.properties.id}-${selectedData.properties.name}`}
          selectedData={selectedData}
          nodes={nodes}
          links={links}
          selectedCPs={selectedCPs}
          onVMUpdate={onVMUpdate}
          onNodeDelete={onNodeDelete}
          onSingleComponentAdd={onSingleComponentAdd}
          onConnectionPointSelect={onConnectionPointSelect}
          onClearSelection={onClearSelection}
        />
      )}
    </>
  );
}
