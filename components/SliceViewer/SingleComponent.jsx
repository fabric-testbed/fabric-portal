import React, { useState } from 'react';
import validator from "@/lib/slices/sliceValidator";
import { default as portalData } from "../../services/portalData.json";
import { Plus, X, HelpCircle } from "lucide-react";

const labelStyle = {
  fontSize: 12,
  fontWeight: 500,
  color: "var(--fp-ink)",
  marginBottom: 2,
  display: "flex",
  alignItems: "center",
  gap: 4,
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

const selectStyle = {
  ...inputStyle,
  cursor: "pointer",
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
  margin: "4px 0",
};

export default function SingleComponent({ component, onSliceComponentAdd, onSliceComponentDelete, addedComponents }) {
  const [componentTypeModel] = useState({
    "GPU": ["RTX6000", "Tesla T4", "A30", "A40"],
    "SmartNIC": ["ConnectX-6", "ConnectX-5"],
    "SharedNIC": ["ConnectX-6"],
    "FPGA": ["Xilinx-U280"],
    "NVME": ["P4510"],
    "Storage": ["NAS"]
  });
  const [modelDetails] = useState({
    "RTX6000": "NVIDIA Corporation TU102GL [Quadro RTX 6000/8000] (rev a1)",
    "Tesla T4": "NVIDIA Corporation TU104GL [Tesla T4] (rev a1)",
    "A30": "NVIDIA Corporation GA100GL [A30 PCIe] (rev a1)",
    "A40": "NVIDIA Corporation GA102GL [A40] (rev a1)",
    "ConnectX-6": "Mellanox ConnectX-6 VPI MCX653 dual port 100Gbps",
    "ConnectX-5": "Mellanox ConnectX-5 Dual Port 10/25GbE",
    "P4510": "Dell Express Flash NVMe P4510 1TB SFF",
    "NAS": "Site-local NAS share",
    "Xilinx-U280": "Xilinx U280 FPGA Dual 100G port accelerator card"
  });
  const [componentType, setComponentType] = useState("");
  const [componentName, setComponentName] = useState("");
  const [componentModel, setComponentModel] = useState("");

  const handleComponentAdd = () => {
    const nodeComponent = {
      "type": componentType,
      "name": componentName,
      "model": componentModel
    };
    setComponentType("");
    setComponentName("");
    setComponentModel("");
    onSliceComponentAdd(nodeComponent);
  };

  const handleComponentDelete = () => {
    onSliceComponentDelete(component);
  };

  const handleComponentTypeChange = (e) => {
    setComponentType(e.target.value);
    setComponentModel("");
  };

  const handleComponentNameChange = (e) => {
    setComponentName(e.target.value);
  };

  const handleComponentModelChange = (e) => {
    setComponentModel(e.target.value);
  };

  const validationResult = validator.validateSingleComponent(componentType, componentName, componentModel, addedComponents);

  return (
    <div>
      {!component ? (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1.2fr auto", gap: 8, alignItems: "end" }}>
            <div>
              <label style={labelStyle}>
                Component Type
                <span title={portalData.helperText.componentDescription}>
                  <HelpCircle size={13} color="#9BA3AE" />
                </span>
              </label>
              <select
                style={selectStyle}
                value={componentType}
                onChange={handleComponentTypeChange}
              >
                <option value="">Choose...</option>
                <option value="GPU">GPU</option>
                <option value="SmartNIC">SmartNIC</option>
                <option value="SharedNIC">SharedNIC</option>
                <option value="FPGA">FPGA</option>
                <option value="NVME">NVME</option>
                <option value="Storage">Storage</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Name</label>
              <input
                type="text"
                style={inputStyle}
                value={componentName}
                onChange={handleComponentNameChange}
                placeholder="at least 2 characters..."
              />
            </div>
            <div>
              <label style={labelStyle}>Model</label>
              <select
                style={componentType === "" ? disabledInputStyle : selectStyle}
                disabled={componentType === ""}
                value={componentModel}
                onChange={handleComponentModelChange}
              >
                <option value="">Choose...</option>
                {componentType !== "" &&
                  componentTypeModel[componentType].map(model =>
                    <option value={model} key={model}>{model}</option>
                  )
                }
              </select>
            </div>
            <button
              type="button"
              disabled={!validationResult.isValid}
              onClick={handleComponentAdd}
              style={{
                border: "1px solid #1E7A45",
                color: "var(--fp-status-success-fg)",
                background: "var(--fp-surface)",
                width: 32,
                height: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: validationResult.isValid ? "pointer" : "not-allowed",
                opacity: validationResult.isValid ? 1 : 0.4,
              }}
            >
              <Plus size={16} />
            </button>
          </div>
          {componentModel !== "" && (
            <div style={{
              fontSize: 11,
              color: "var(--fp-muted)",
              background: "var(--fp-surface-alt)",
              border: "1px solid var(--fp-border)",
              padding: "4px 8px",
              marginTop: 4,
            }}>
              Model Details: {modelDetails[componentModel]}
            </div>
          )}
          {!validationResult.isValid && validationResult.message !== "" && (
            <div style={alertStyle}>{validationResult.message}</div>
          )}
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr 1.2fr auto",
          gap: 8,
          alignItems: "center",
          marginBottom: 4,
        }}>
          <select style={disabledInputStyle} disabled>
            <option>{component.type}</option>
          </select>
          <input type="text" style={disabledInputStyle} defaultValue={component.name} disabled />
          <select style={disabledInputStyle} disabled>
            <option>{component.model}</option>
          </select>
          <button
            type="button"
            onClick={handleComponentDelete}
            style={{
              border: "1px solid #D9534F",
              color: "#D9534F",
              background: "var(--fp-surface)",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
