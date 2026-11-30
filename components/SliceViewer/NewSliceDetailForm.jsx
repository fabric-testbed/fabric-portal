import React, { useState, useEffect } from 'react'
import SingleComponent from './SingleComponent';
import validator from "@/lib/slices/sliceValidator";
import Dropfile from "../common/Dropfile";
import { Info, ChevronUp, ChevronDown } from "lucide-react";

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
  padding: "0 10px",
  height: 32,
  cursor: "pointer",
};

const btnDelete = {
  border: "1px solid #D9534F",
  color: "#fff",
  background: "#D9534F",
  fontSize: 11,
  fontWeight: 600,
  padding: "0 10px",
  height: 32,
  cursor: "pointer",
};

const btnSelect = {
  border: "1px solid #1E7A45",
  color: "#fff",
  background: "#1E7A45",
  fontSize: 11,
  fontWeight: 600,
  padding: "0 10px",
  height: 32,
  cursor: "pointer",
};

const btnToggle = {
  border: "1px solid var(--fp-blue)",
  color: "var(--fp-blue)",
  background: "var(--fp-surface)",
  width: 32,
  height: 32,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};

function parseCapacities(caps) {
  if (!caps) return { core: 0, ram: 0, disk: 0 };
  if (typeof caps === "object") return caps;
  try { return JSON.parse(caps); } catch { return { core: 0, ram: 0, disk: 0 }; }
}

export default function NewSliceDetailForm({ data, nodes, links, selectedCPs, onVMUpdate, onNodeDelete, onConnectionPointSelect, onSingleComponentAdd, onJsonUpload }) {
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
  const [showVMComponent, setShowVMComponent] = useState(false);
  const [validationResult, setValidationResult] = useState({ isValid: true, message: "" });

  useEffect(() => {
    setNodeName("");
    setIsNameChanged(false);
    setCore(0);
    setIsCoreChanged(false);
    setRam(0);
    setIsRamChanged(false);
    setDisk(0);
    setIsDiskChanged(false);
    setShowVMComponent(false);
    setValidationResult({ isValid: true, message: "" });
  }, [data?.properties?.id]);

  const handleNameChange = (e) => {
    const name = e.target.value;
    const result = validator.validateDetailForm("name", name, data.id, nodes);
    setNodeName(name);
    setValidationResult(result);
    setIsNameChanged(true);
  }

  const handleCoreChange = (e) => {
    const val = Number(e.target.value);
    const result = validator.validateDetailForm("capacity", val);
    setCore(val);
    setValidationResult(result);
    setIsCoreChanged(true);
  }

  const handleRamChange = (e) => {
    const val = Number(e.target.value);
    const result = validator.validateDetailForm("capacity", val);
    setRam(val);
    setValidationResult(result);
    setIsRamChanged(true);
  }

  const handleDiskChange = (e) => {
    const val = Number(e.target.value);
    const result = validator.validateDetailForm("capacity", val);
    setDisk(val);
    setValidationResult(result);
    setIsDiskChanged(true);
  }

  const handleBootScriptChange = (e) => {
    setBootScript(e.target.value);
    setIsBootScriptChanged(true);
  }

  const handleVMUpdate = (e) => {
    e.preventDefault();
    const newName = isNameChanged ? nodeName : data.properties.name;
    const newCore = isCoreChanged ? core : parseCapacities(data.capacities).core;
    const newRam = isRamChanged ? ram : parseCapacities(data.capacities).ram;
    const newDisk = isDiskChanged ? disk : parseCapacities(data.capacities).disk;
    const newBootScript = isBootScriptChanged ? BootScript : data.BootScript;
    const capacities = JSON.stringify({ core: newCore, ram: newRam, disk: newDisk });
    onVMUpdate({ vm_id: data.id, new_name: newName, new_capacities: capacities, new_boot_script: newBootScript });
  }

  const isCPAvailable = () => {
    const cp_id = parseInt(data.id);
    for (const link of links) {
      if (link.source === cp_id) return false;
    }
    if (selectedCPs.length === 0) return true;
    for (const cp of selectedCPs) {
      if (cp_id === parseInt(cp.id)) return false;
    }
    return true;
  }

  const handleSelect = () => onConnectionPointSelect(data);
  const handleNodeDelete = () => onNodeDelete(data);
  const handleSingleComponentAdd = (componentData) => onSingleComponentAdd(componentData);
  const handleFileDrop = (textStr) => onJsonUpload(textStr);

  const getVMComponents = () => {
    const vm_component_ids = [];
    for (const link of links) {
      if (link.Class === "has" && link.source === parseInt(data.id)) {
        vm_component_ids.push(link.target);
      }
    }
    const vm_components = [];
    if (vm_component_ids && vm_component_ids.length > 0) {
      for (const compo_id of vm_component_ids) {
        const node = nodes.filter(node => node.id === compo_id)[0];
        vm_components.push({ type: node.Type, name: node.Name, model: node.Model });
      }
    }
    return vm_components;
  }

  let componentKey = "";
  if (data && data.properties) {
    componentKey = `${data.properties.id}-${data.properties.name}`;
  }

  return (
    <div className="new-slice-detail-form" key={componentKey}>
      <form>
        {/* Empty state */}
        {(!data || !data.properties) && nodes.length > 0 && (
          <div style={{ padding: "8px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--fp-muted)" }}>
              <Info size={15} color="#9BA3AE" />
              Click an element on the topology to view details or make changes.
            </div>
          </div>
        )}
        {(!data || !data.properties) && nodes.length === 0 && (
          <div style={{ padding: "8px 12px" }}>
            <Dropfile
              onFileDrop={handleFileDrop}
              accept={{ 'application/json': [] }}
              acceptFormat={"json"}
              textStr={"Click to select or drag & drop your slice topology JSON file here."}
            />
          </div>
        )}

        {/* CompositeNode (Site) */}
        {data && data.properties && data.properties.class === "CompositeNode" && (
          <div style={{ padding: 10 }}>
            <label style={labelStyle}>Site Name</label>
            <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
          </div>
        )}

        {/* Facility Port */}
        {data && data.properties && data.properties.type === "Facility" && (
          <div style={{ padding: 10 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "end" }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Facility Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <button type="button" onClick={handleNodeDelete} style={btnDelete}>Delete</button>
            </div>
            {!validationResult.isValid && validationResult.message !== "" && (
              <div style={alertStyle}>{validationResult.message}</div>
            )}
          </div>
        )}

        {/* VM */}
        {data && data.properties && data.properties.type === "VM" && (
          <div style={{ padding: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto auto auto", gap: 8, alignItems: "end" }}>
              <div>
                <label style={labelStyle}>VM Name</label>
                <input type="text" style={inputStyle} defaultValue={data.properties.name} onChange={handleNameChange} />
              </div>
              <div>
                <label style={labelStyle}>Cores</label>
                <input type="number" style={inputStyle} defaultValue={parseCapacities(data.capacities).core} onChange={handleCoreChange} />
              </div>
              <div>
                <label style={labelStyle}>RAM (GB)</label>
                <input type="number" style={inputStyle} defaultValue={parseCapacities(data.capacities).ram} onChange={handleRamChange} />
              </div>
              <div>
                <label style={labelStyle}>Disk (GB)</label>
                <input type="number" style={inputStyle} defaultValue={parseCapacities(data.capacities).disk} onChange={handleDiskChange} />
              </div>
              <button
                type="button"
                disabled={!validationResult.isValid}
                onClick={handleVMUpdate}
                style={{ ...btnUpdate, opacity: validationResult.isValid ? 1 : 0.5, cursor: validationResult.isValid ? "pointer" : "not-allowed" }}
              >
                Update
              </button>
              <button type="button" onClick={handleNodeDelete} style={btnDelete}>Delete</button>
              <button type="button" onClick={() => setShowVMComponent(!showVMComponent)} style={btnToggle}>
                {showVMComponent ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
            {!validationResult.isValid && validationResult.message !== "" && (
              <div style={alertStyle}>{validationResult.message}</div>
            )}
            {showVMComponent && (
              <div style={{ marginTop: 8 }}>
                <div>
                  <label style={labelStyle}>Boot Script (optional)</label>
                  <textarea
                    style={{ ...inputStyle, height: "auto", padding: "6px 8px", resize: "vertical" }}
                    rows="1"
                    defaultValue={data.BootScript}
                    onChange={handleBootScriptChange}
                  />
                </div>
                <div style={{ marginTop: 8 }}>
                  <SingleComponent
                    addedComponents={getVMComponents()}
                    onSliceComponentAdd={handleSingleComponentAdd}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Component */}
        {data && data.properties && data.properties.class === "Component" && (
          <div style={{ padding: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 2fr auto", gap: 8, alignItems: "end" }}>
              <div>
                <label style={labelStyle}>Component Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
              <div>
                <label style={labelStyle}>Model</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.model} disabled />
              </div>
              <div>
                <label style={labelStyle}>Detail</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.detail} disabled />
              </div>
              <button type="button" onClick={handleNodeDelete} style={btnDelete}>Delete</button>
            </div>
          </div>
        )}

        {/* ConnectionPoint */}
        {data && data.properties && data.properties.class === "ConnectionPoint" && (
          <div style={{ padding: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "end" }}>
              <div>
                <label style={labelStyle}>Connection Point Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
              <div>
                {data.properties.type !== "ServicePort" && isCPAvailable() && (
                  <button type="button" onClick={handleSelect} style={btnSelect}>Select</button>
                )}
                {data.properties.type === "ServicePort" && (
                  <button type="button" onClick={handleNodeDelete} style={btnDelete}>Delete</button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* NetworkService */}
        {data && data.properties && data.properties.class === "NetworkService" && data.properties.type !== "VLAN" && (
          <div style={{ padding: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "end" }}>
              <div>
                <label style={labelStyle}>Network Service Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
              <button type="button" onClick={handleNodeDelete} style={btnDelete}>Delete</button>
            </div>
          </div>
        )}

        {/* VLAN */}
        {data && data.properties && data.properties.type === "VLAN" && (
          <div style={{ padding: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <label style={labelStyle}>VLAN Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
