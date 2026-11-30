import React, { useState } from 'react';
import SiteResourceTable from './SiteResourceTable';
import SingleComponent from './SingleComponent';
import Select from 'react-select';
import _ from "lodash";
import validator from "@/lib/slices/sliceValidator";
import { sitesNameMapping } from "../../assets/data/sites";
import Link from "next/link";
import { default as portalData } from "../../services/portalData.json";
import { HelpCircle, ChevronDown, ChevronRight } from "lucide-react";

const osImageToAbbr = {
  "CentOS Stream 8": "default_centos8_stream",
  "CentOS Stream 9": "default_centos9_stream",
  "CentOS Stream 10": "default_centos10_stream",
  "Debian 11": "default_debian_11",
  "Debian 12": "default_debian_12",
  "Debian 13": "default_debian_13",
  "Fedora 39": "default_fedora_39",
  "Fedora 40": "default_fedora_40",
  "FreeBSD 13": "default_freebsd_13_zfs",
  "FreeBSD 14": "default_freebsd_14_zfs",
  "Kali": "default_kali",
  "OpenBSD 7": "default_openbsd_7",
  "Rocky 8": "default_rocky_8",
  "Rocky 9": "default_rocky_9",
  "Rocky 10": "default_rocky_10",
  "Ubuntu 20": "default_ubuntu_20",
  "Ubuntu 22": "default_ubuntu_22",
  "Ubuntu 24": "default_ubuntu_24",
  "Ubuntu 25": "default_ubuntu_25",
  "Custom Rocky 8": "docker_rocky_8",
  "Custom Rocky 9": "docker_rocky_9",
  "Custom Rocky 10": "docker_rocky_10",
  "Custom Ubuntu 20": "docker_ubuntu_20",
  "Custom Ubuntu 22": "docker_ubuntu_22",
  "Custom Ubuntu 24": "docker_ubuntu_24",
  "Custom Ubuntu 25": "docker_ubuntu_25",
  "DPU Ubuntu 24": "dpu_ubuntu_24",
  "BMv2 Ubuntu 20": "attestable_bmv2_ubuntu_20"
};

const labelStyle = {
  fontSize: 11,
  fontWeight: 500,
  color: "var(--fp-ink)",
  marginBottom: 1,
  display: "flex",
  alignItems: "center",
  gap: 3,
};

const inputStyle = {
  width: "100%",
  height: 28,
  border: "1px solid var(--fp-border)",
  padding: "0 8px",
  fontSize: 12,
  color: "var(--fp-ink-body)",
  outline: "none",
  background: "var(--fp-surface)",
};

const selectStyle = { ...inputStyle, cursor: "pointer" };

const disabledSelectStyle = {
  ...inputStyle,
  background: "var(--fp-surface-alt)",
  color: "var(--fp-muted)",
  cursor: "not-allowed",
};

const alertStyle = {
  fontSize: 11,
  color: "var(--fp-status-warning-fg)",
  background: "var(--fp-gold-tint-fill)",
  border: "1px solid var(--fp-gold-tint-border)",
  padding: "4px 8px",
  marginBottom: 4,
};

const sectionLabelStyle = {
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: ".06em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
  marginBottom: 4,
};

const reactSelectStyles = {
  control: (base) => ({
    ...base,
    minHeight: 28,
    height: 28,
    fontSize: 12,
    borderColor: "var(--fp-border)",
    borderRadius: 0,
    boxShadow: "none",
    "&:hover": { borderColor: "var(--fp-blue)" },
  }),
  valueContainer: (base) => ({ ...base, padding: "0 8px" }),
  input: (base) => ({ ...base, margin: 0, padding: 0 }),
  indicatorsContainer: (base) => ({ ...base, height: 30 }),
  option: (base, state) => ({
    ...base,
    fontSize: 12,
    padding: "6px 10px",
    backgroundColor: state.isSelected ? "#1A73B5" : state.isFocused ? "var(--fp-blue-tint-fill)" : "var(--fp-surface)",
    color: state.isSelected ? "#fff" : "var(--fp-ink-body)",
  }),
  menu: (base) => ({ ...base, borderRadius: 0 }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
};


export default function SideNodes({ resources, nodes, projectTags, facilityPorts, onVMAdd, onFacilityAdd, onSwitchAdd }) {
  const [selectedSite, setSelectedSite] = useState({ status: "" });
  const [selectedSiteOption, setSelectedSiteOption] = useState({});
  const [nodeName, setNodeName] = useState("");
  const [core, setCore] = useState(2);
  const [ram, setRam] = useState(6);
  const [disk, setDisk] = useState(10);
  const [nodeType, setNodeType] = useState("VM");
  const [nodeComponents, setNodeComponents] = useState([]);
  const [imageType, setImageType] = useState("qcow2");
  const [selectedImageRef, setSelectedImageRef] = useState("default_rocky_8");
  const [BootScript, setBootScript] = useState("");
  const [bandwidth, setBandwidth] = useState(0);
  const [vlan, setVlan] = useState("");
  const [showResources, setShowResources] = useState(false);

  const handleAddNode = () => {
    if (nodeType === "VM") {
      const image = `${selectedImageRef},${imageType}`;
      onVMAdd(selectedSite.name, nodeName, Number(core),
        Number(ram), Number(disk), image, nodeComponents, BootScript);
      setNodeName("");
      setCore(2);
      setRam(6);
      setDisk(10);
      setNodeType("VM");
      setNodeComponents([]);
      setImageType("qcow2");
      setSelectedImageRef("default_rocky_8");
      setBootScript("");
    } else if (nodeType === "Facility") {
      onFacilityAdd(selectedSite.name, nodeName, Number(bandwidth), vlan);
      setNodeName("");
      setBandwidth(0);
      setVlan("");
    } else if (nodeType === "Switch") {
      onSwitchAdd(selectedSite.name, nodeName);
      setNodeName("");
    }
  }

  const getFacilityPortNames = () => {
    const fpNames = [];
    for (const tag of projectTags) {
      if (tag === "Net.AllFacilityPorts") {
        return (facilityPorts || []).map(fp => fp.name);
      }
      if (tag.includes("Net.FacilityPort")) {
        fpNames.push(tag.slice(17));
      }
    }
    return fpNames;
  }

  const getFacilityPortVlanRange = (name) => {
    const fp = (facilityPorts || []).find(fp => fp.name === name);
    return fp && fp.vlan_range && fp.vlan_range.length > 0 ? fp.vlan_range[0] : "";
  }

  const handleSliceComponentAdd = (component) => {
    const cloned_nodeComponents = _.clone(nodeComponents);
    cloned_nodeComponents.push(component);
    setNodeComponents(cloned_nodeComponents);
  }

  const handleSliceComponentDelete = (component) => {
    const updated_nodeComponents = [];
    for (const c of nodeComponents) {
      if (c.name !== component.name) {
        updated_nodeComponents.push(c);
      }
    }
    setNodeComponents(updated_nodeComponents);
  }

  const getSiteResource = (name) => {
    for (const site of resources.parsedSites) {
      if (site.name === name) {
        return site;
      }
    }
  }

  const generateSiteOptions = (sites) => {
    let options = [{ value: "Random", label: "*Random*" }];
    const sortedSiteOptions = [];
    for (const site of sites) {
      sortedSiteOptions.push({ value: site.name, label: site.name });
    }
    sortedSiteOptions.sort((a, b) => a.value.localeCompare(b.value));
    options = options.concat(sortedSiteOptions);
    return options;
  }

  const handleSiteChange = (e) => {
    if (e.value === "") {
      setSelectedSiteOption({});
    } else if (e.value === "Random") {
      const sites = resources.parsedSites;
      const random_site = sites[Math.floor(Math.random() * sites.length)];
      setSelectedSiteOption({ value: random_site.name, label: random_site.name });
      setSelectedSite(getSiteResource(random_site.name));
    } else {
      setSelectedSiteOption({ value: e.value, label: e.value });
      setSelectedSite(getSiteResource(e.value));
    }
  }

  const handleNodeTypeChange = (e) => {
    setNodeType(e.target.value);
    setNodeName("");
  }

  const checkSwitchAccess = () => {
    let access = false;
    for (const tag of projectTags) {
      if (tag === "Switch.P4") access = true;
    }
    return access && selectedSite && selectedSite.freeSwitch;
  }

  const getResourcesSum = () => {
    const selectedLabels = [
      "freeCore", "freeDisk", "freeRAM", "freeGPU", "freeNVME",
      "freeSmartNIC", "freeSharedNIC",
    ];
    const sum = { id: 999, name: "FABRIC Testbed" };
    _.each(resources.parsedSites, (site) => {
      _.each(selectedLabels, (label) => sum[label] = (sum[label] || 0) + site[label]);
    });
    return sum;
  }

  let validationResult = false;
  if (nodeType === "VM") {
    validationResult = selectedSiteOption &&
      validator.validateVMNodeComponents(selectedSiteOption.value, nodeName, nodes, core, ram, disk, nodeComponents, BootScript);
  } else if (nodeType === "Facility") {
    validationResult = selectedSiteOption &&
      validator.validateFPNode(selectedSiteOption.value, nodeName, bandwidth, vlan, getFacilityPortVlanRange(nodeName))
  } else if (nodeType === "Switch") {
    validationResult = selectedSiteOption &&
      validator.validateSwitchNode(selectedSiteOption.value, nodeName, nodes);
  }

  const availableFPs = getFacilityPortNames();

  const siteFPs = selectedSiteOption?.value
    ? [...new Set(availableFPs.filter(name =>
      (facilityPorts || []).some(fp => fp.name === name && fp.site === selectedSiteOption.value)
    ))]
    : [...new Set(availableFPs)];

  return (
    <div>
      {resources !== null && (
        <div>
          {/* Site resource summary — collapsible */}
          {!_.isEmpty(selectedSiteOption) ? (
            <div style={{ marginBottom: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <Link
                  href={`/resources/sites/${selectedSiteOption.value}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--fp-blue)", textDecoration: "none", fontSize: 12, fontWeight: 500 }}
                >
                  {selectedSiteOption.value}
                  {sitesNameMapping.acronymToLongName[selectedSiteOption.value] &&
                    ` (${sitesNameMapping.acronymToLongName[selectedSiteOption.value]})`}
                </Link>
                {selectedSite.status.state === "Maint" && (
                  <span style={{ fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#D9534F", padding: "2px 7px" }}>
                    Maintenance
                  </span>
                )}
                {selectedSite.status.state === "PreMaint" && (
                  <span style={{ fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#F5C518", padding: "2px 7px" }}>
                    Pre-Maintenance
                  </span>
                )}
                {selectedSite.status.state === "PartMaint" && (
                  <span style={{ fontSize: 10.5, fontWeight: 600, color: "#fff", background: "#F5C518", padding: "2px 7px" }}>
                    Partial Maintenance
                  </span>
                )}
              </div>
              {showResources && <SiteResourceTable site={selectedSite} />}
            </div>
          ) : (
            <div style={{ marginBottom: 6 }}>
              {showResources && <SiteResourceTable site={getResourcesSum()} />}
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowResources(!showResources)}
            style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 11, fontWeight: 500, color: "var(--fp-blue)", display: "flex", alignItems: "center", gap: 3, marginBottom: 6 }}
          >
            {showResources ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            {showResources ? "Hide" : "Show"} Resources
          </button>

          {/* Node form */}
          <div style={{ background: "var(--fp-surface-alt)", border: "1px solid var(--fp-border)", padding: "6px 10px", display: "flex", flexDirection: "column", gap: 4 }}>
            {/* Row 1: Site + Node Type + Node Name */}
            <div style={{ display: "grid", gridTemplateColumns: nodeType === "Facility" ? "1fr 1fr 2fr" : "1fr 1fr 2fr", gap: 6 }}>
              <div>
                <label style={labelStyle}>
                  Site
                  <span title={portalData.helperText.sitesDescription}>
                    <HelpCircle size={13} color="#9BA3AE" />
                  </span>
                </label>
                <Select
                  value={selectedSiteOption}
                  isSearchable={true}
                  onChange={handleSiteChange}
                  options={generateSiteOptions(resources.parsedSites)}
                  styles={reactSelectStyles}
                  menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                />
              </div>
              <div>
                <label style={labelStyle}>
                  Node Type
                  <span title={portalData.helperText.nodeDescription}>
                    <HelpCircle size={13} color="#9BA3AE" />
                  </span>
                </label>
                <select style={selectStyle} onChange={handleNodeTypeChange} value={nodeType}>
                  <option value="VM">VM</option>
                  {availableFPs.length > 0 && <option value="Facility">Facility Port</option>}
                  {checkSwitchAccess() && <option value="Switch">P4 Switch</option>}
                </select>
              </div>
              <div>
                {["VM", "Switch"].includes(nodeType) ? (
                  <>
                    <label style={labelStyle}>
                      Node Name
                      <span title={portalData.helperText.nodeNameDescription}>
                        <HelpCircle size={13} color="#9BA3AE" />
                      </span>
                    </label>
                    <input
                      type="text"
                      style={inputStyle}
                      value={nodeName}
                      onChange={(e) => setNodeName(e.target.value)}
                      placeholder="at least 2 characters..."
                    />
                  </>
                ) : (
                  <>
                    <label style={labelStyle}>Node Name</label>
                    <select
                      style={selectedSiteOption?.value && siteFPs.length === 0 ? disabledSelectStyle : selectStyle}
                      value={nodeName}
                      onChange={(e) => setNodeName(e.target.value)}
                      disabled={selectedSiteOption?.value && siteFPs.length === 0}
                    >
                      <option value="">Choose...</option>
                      {siteFPs.map((name, i) => (
                        <option value={name} key={`fp-name-${i}`}>{name}</option>
                      ))}
                    </select>
                  </>
                )}
              </div>
            </div>
            {nodeType === "Facility" && selectedSiteOption?.value && siteFPs.length === 0 && (
              <div style={alertStyle}>
                No facility ports are available at {selectedSiteOption.value} for this project.
              </div>
            )}

            {/* Facility Port bandwidth/vlan */}
            {nodeType === "Facility" && nodeName && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                <div>
                  <label style={labelStyle}>
                    Bandwidth
                    <span title={portalData.helperText.bandwidthDescription}>
                      <HelpCircle size={13} color="#9BA3AE" />
                    </span>
                  </label>
                  <input type="number" style={inputStyle} value={bandwidth} onChange={(e) => setBandwidth(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>VLAN (Range: {getFacilityPortVlanRange(nodeName)})</label>
                  <input type="text" style={inputStyle} value={vlan} onChange={(e) => setVlan(e.target.value)} />
                </div>
              </div>
            )}

            {/* VM: Cores, RAM, Disk, OS Image, Format */}
            {nodeType === "VM" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 2fr 1fr", gap: 6 }}>
                <div>
                  <label style={labelStyle}>Cores</label>
                  <input type="number" style={inputStyle} value={core} onChange={(e) => setCore(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>RAM (GB)</label>
                  <input type="number" style={inputStyle} value={ram} onChange={(e) => setRam(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Disk (GB)</label>
                  <input type="number" style={inputStyle} value={disk} onChange={(e) => setDisk(e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>
                    OS Image
                    <span title={portalData.helperText.customImagesDescription}>
                      <HelpCircle size={13} color="#9BA3AE" />
                    </span>
                  </label>
                  <select style={selectStyle} value={selectedImageRef} onChange={(e) => setSelectedImageRef(e.target.value)}>
                    {Object.entries(osImageToAbbr).map(([label, value]) => (
                      <option value={value} key={`osImage-${value}`}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Format</label>
                  <select style={disabledSelectStyle} disabled>
                    <option>{imageType}</option>
                  </select>
                </div>
              </div>
            )}

            {/* Validation message */}
            {!validationResult.isValid && validationResult.message !== "" && (
              <div style={alertStyle}>{validationResult.message}</div>
            )}

            {/* Boot Script */}
            {nodeType === "VM" && (
              <div>
                <label style={labelStyle}>
                  Boot Script (optional)
                  <span title={portalData.helperText.bootScriptDescription}>
                    <HelpCircle size={13} color="#9BA3AE" />
                  </span>
                </label>
                <textarea
                  style={{ ...inputStyle, height: "auto", padding: "6px 8px", resize: "vertical" }}
                  rows="1"
                  value={BootScript}
                  onChange={(e) => setBootScript(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Components section (VM only) */}
          {nodeType === "VM" && (
            <div style={{ background: "var(--fp-surface-alt)", border: "1px solid var(--fp-border)", borderTop: 0, padding: "6px 10px" }}>
              <SingleComponent
                addedComponents={nodeComponents}
                onSliceComponentAdd={handleSliceComponentAdd}
              />
              <div style={{ ...sectionLabelStyle, marginTop: 4, marginBottom: 4 }}>Added Components:</div>
              {nodeComponents.length === 0 && (
                <div style={alertStyle}>
                  No component added. Please click the <strong>+</strong> button to add a component.
                </div>
              )}
              {nodeComponents.length > 0 && nodeComponents.map((component) =>
                <SingleComponent
                  key={component.name}
                  component={component}
                  onSliceComponentDelete={handleSliceComponentDelete}
                />
              )}
            </div>
          )}

          {/* Add Node button */}
          <div style={{ marginTop: 6 }}>
            <button
              type="button"
              onClick={() => handleAddNode()}
              disabled={!(selectedSiteOption && selectedSiteOption.value) || nodeName === "" || !validationResult.isValid || (nodeType === "Facility" && siteFPs.length === 0)}
              style={{
                border: "1px solid #1E7A45",
                color: "#fff",
                background: "#1E7A45",
                fontSize: 12,
                fontWeight: 600,
                padding: "0 14px",
                height: 28,
                cursor: (!(selectedSiteOption && selectedSiteOption.value) || nodeName === "" || !validationResult.isValid) ? "not-allowed" : "pointer",
                opacity: (!(selectedSiteOption && selectedSiteOption.value) || nodeName === "" || !validationResult.isValid) ? 0.5 : 1,
              }}
            >
              Add Node
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
