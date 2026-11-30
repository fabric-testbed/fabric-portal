"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { v4 as uuidv4 } from "uuid";
import _ from "lodash";
import moment from "moment";
import { toast } from "react-toastify";
import { saveAs } from "file-saver";

import ProjectTags from "@/components/SliceViewer/ProjectTags";
import Graph from "@/components/SliceViewer/Graph";
import TopologyPanel from "@/components/SliceViewer/TopologyPanel";
import SpinnerWithText from "@/components/common/SpinnerWithText";
import CalendarDateTime from "@/components/common/CalendarDateTime.jsx";
import SliverKeyMultiSelect from "@/components/SliceViewer/SliverKeyMultiSelect";

import { LogIn, HelpCircle, RefreshCw, Shield, Network, Rocket } from "lucide-react";

import sliceParser from "@/services/parser/sliceParser.js";
import builder from "@/lib/slices/sliceBuilder.js";
import editor from "@/lib/slices/sliceEditor.js";
import validator from "@/lib/slices/sliceValidator.js";

import { sitesNameMapping } from "@/assets/data/sites";
import sitesParser from "@/services/parser/sitesParser";
import facilityPortsParser from "@/services/parser/facilityPortsParser";

import { getResources } from "@/services/resourceService.js";
import { createSlice, getSlices } from "@/services/sliceService.js";
import { getProjectById } from "@/services/projectService.js";

import { autoCreateTokens } from "@/utils/manageTokens";
import { getActiveKeys } from "@/services/sshKeyService";

import portalData from "@/services/portalData.json";

/* ── Design tokens ── */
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

const BUILDER_TABS = [
  { key: "permissions", label: "Permissions", icon: Shield },
  { key: "topology", label: "Topology", icon: Network },
  { key: "launch", label: "Launch", icon: Rocket },
];

const builderTabStyle = (active) => ({
  flex: 1,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 5,
  padding: "8px 12px",
  fontSize: 11,
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: ".04em",
  border: "none",
  borderBottom: active ? "2px solid var(--fp-blue)" : "2px solid transparent",
  background: "none",
  color: active ? "var(--fp-blue)" : "var(--fp-faint)",
  cursor: "pointer",
  marginBottom: -1,
});

function NewSliceForm() {
  const router = useRouter();
  const params = useParams();

  const [sliceName, setSliceName] = useState("");
  const [sshKey, setSshKey] = useState("");
  const [selectedKeyIDs, setSelectedKeyIDs] = useState([]);
  const [leaseEndTime, setLeaseEndTime] = useState("");
  const [leaseStartTime, setLeaseStartTime] = useState("");
  const [showResourceSpinner, setShowResourceSpinner] = useState(false);
  const [showKeySpinner, setShowKeySpinner] = useState(false);
  const [showSliceSpinner, setShowSliceSpinner] = useState(false);
  const [showProjectSpinner, setShowProjectSpinner] = useState(false);
  const [sliverKeys, setSliverKeys] = useState([]);
  const [graphID, setGraphID] = useState("");
  const [sliceNodes, setSliceNodes] = useState([]);
  const [sliceLinks, setSliceLinks] = useState([]);
  const [selectedData, setSelectedData] = useState(null);
  const [parsedResources, setParsedResources] = useState(null);
  const [facilityPorts, setFacilityPorts] = useState([]);
  const [selectedCPs, setSelectedCPs] = useState([]);
  const [project, setProject] = useState({});
  const [projectTags, setProjectTags] = useState([]);
  const [builderTab, setBuilderTab] = useState("topology");

  useEffect(() => {
    const fetchData = async () => {
      setShowResourceSpinner(true);
      setShowKeySpinner(true);
      setShowProjectSpinner(true);

      try {
        const { data: resources } = await getResources(1, null, null, "sites,facility_ports");
        const { data: keys } = await getActiveKeys();
        const { data: projectRes } = await getProjectById(params.project_id);
        const parsedObj = sitesParser(resources.data[0], sitesNameMapping.acronymToShortName);
        const parsedFPs = facilityPortsParser(resources.data[0], {});

        setParsedResources(parsedObj);
        setFacilityPorts(parsedFPs);
        setShowResourceSpinner(false);
        setSliverKeys(keys.results.filter(k => k.fabric_key_type === "sliver"));
        setProject(projectRes.results[0]);
        setProjectTags(projectRes.results[0].tags);
        setShowKeySpinner(false);
        setShowProjectSpinner(false);
      } catch (ex) {
        toast.error("Failed to load resource/ sliver key information. Please reload this page.");
      }
      setGraphID(uuidv4());
    };
    fetchData();
  }, [params.project_id]);

  const refreshSSHKey = async () => {
    setShowKeySpinner(true);
    try {
      const { data: keys } = await getActiveKeys();
      setSliverKeys(keys.results.filter(k => k.fabric_key_type === "sliver"));
      setShowKeySpinner(false);
    } catch (ex) {
      setShowKeySpinner(false);
      toast.error("Failed to refresh keys. Please try again later.");
    }
  };

  const handleSliceNameChange = (e) => setSliceName(e.target.value);

  const handleKeyCheck = (keyID) => {
    if (selectedKeyIDs.includes(keyID)) {
      setSelectedKeyIDs(selectedKeyIDs.filter(k => k !== keyID));
    } else {
      setSelectedKeyIDs([...selectedKeyIDs, keyID]);
    }
  };

  const handleLeaseStartChange = (value) => {
    const inputTime = moment(value).format();
    const date = inputTime.substring(0, 10);
    const time = inputTime.substring(11, 19);
    const offset = inputTime.substring(19).replace(":", "");
    setLeaseStartTime([date, time, offset].join(" "));
  };

  const handleLeaseEndChange = (value) => {
    const inputTime = moment(value).format();
    const date = inputTime.substring(0, 10);
    const time = inputTime.substring(11, 19);
    const offset = inputTime.substring(19).replace(":", "");
    setLeaseEndTime([date, time, offset].join(" "));
  };

  const generateSliceJSON = () => {
    return JSON.stringify({
      directed: false, multigraph: false, graph: {},
      nodes: sliceNodes, edges: sliceLinks,
    });
  };

  const generateGraphElements = () => {
    return sliceParser({
      directed: false, multigraph: false, graph: {},
      nodes: sliceNodes, edges: sliceLinks,
    }, "new");
  };

  const handleSaveDraft = (toastMessage) => {
    const sliceJSON = {
      directed: false, multigraph: false, graph: {},
      nodes: sliceNodes, edges: sliceLinks,
    };
    try { localStorage.setItem("sliceDraft", JSON.stringify(sliceJSON)); } catch { /* Safari private mode */ }
    if (toastMessage === "withMessage") {
      toast.success("The slice draft is successfully saved in your browser.");
    }
  };

  const handleSaveJSON = () => {
    const sliceJSON = {
      directed: false, multigraph: false, graph: {},
      nodes: sliceNodes, edges: sliceLinks,
    };
    var jsonBlob = new Blob([JSON.stringify(sliceJSON)], { type: 'application/javascript;charset=utf-8' });
    saveAs(jsonBlob, sliceName !== "" ? `${sliceName}.json` : `new-slice.json`);
  };

  const handleUseDraft = () => {
    const sliceDraft = JSON.parse((() => { try { return localStorage.getItem("sliceDraft"); } catch { return null; } })());
    if (!sliceDraft) { toast.error("No draft found."); return; }
    setSliceNodes(sliceDraft.nodes || []);
    setSliceLinks(sliceDraft.edges || sliceDraft.links || []);
    setGraphID(sliceDraft.nodes?.length > 0 ? sliceDraft.nodes[0].GraphID : "");
  };

  const handleJsonUpload = (sliceStr) => {
    const sliceJSON = JSON.parse(sliceStr);
    try {
      setSliceNodes(sliceJSON.nodes || []);
      setSliceLinks(sliceJSON.edges || sliceJSON.links || []);
      setGraphID(sliceJSON.nodes?.length > 0 ? sliceJSON.nodes[0].GraphID : "");
    } catch (err) {
      toast.error("Failed to render the slice topology. Please try with a different slice JSON file.")
    }
  };

  const handleClearGraph = () => {
    setSliceNodes([]);
    setSliceLinks([]);
    setSelectedData(null);
    setSelectedCPs([]);
  };

  const handleNodeSelect = (data) => {
    setSelectedData(data);
    setBuilderTab("topology");
  };
  const handleClearSelection = () => setSelectedData(null);

  const handleCPAdd = (cp) => {
    const cloned_selectedCPs = _.clone(selectedCPs);
    cloned_selectedCPs.push(cp);
    setSelectedCPs(cloned_selectedCPs);
  };

  const handleCPRemove = (cp_id) => {
    setSelectedCPs(selectedCPs.filter(cp => cp.id !== cp_id));
  };

  const handleNodeDelete = (el) => {
    const updated_nodes = [];
    const updated_links = [];
    const { to_remove_node_ids, to_remove_link_ids } = el.properties.type === "VM"
      ? editor.removeVM(el, sliceNodes, sliceLinks)
      : editor.removeComponent(el, sliceNodes, sliceLinks);

    for (const node of sliceNodes) {
      if (!to_remove_node_ids.includes(parseInt(node.id))) updated_nodes.push(node);
    }
    for (const link of sliceLinks) {
      if (!to_remove_link_ids.includes(parseInt(link.id))) updated_links.push(link);
    }

    setSliceNodes([]);
    setSliceLinks([]);
    setSelectedData(null);
    setTimeout(() => {
      setSliceNodes(updated_nodes);
      setSliceLinks(updated_links);
    }, 0);
  };

  const handleVMAdd = (site, name, core, ram, disk, image, sliceComponents, BootScript) => {
    const node = {
      type: "VM", site, name,
      capacities: { core, ram, disk },
      image, BootScript,
    };
    const { newSliceNodes, newSliceLinks } = builder.addVM(node, sliceComponents, graphID, sliceNodes, sliceLinks);
    setSliceNodes(newSliceNodes);
    setSliceLinks(newSliceLinks);
  };

  const handleFacilityAdd = (site, name, bandwidth, vlan) => {
    const node = {
      type: "Facility", site, name,
      capacities: { bw: bandwidth },
      labels: { vlan },
    };
    const { newSliceNodes, newSliceLinks } = builder.addFacility(node, graphID, sliceNodes, sliceLinks);
    setSliceNodes(newSliceNodes);
    setSliceLinks(newSliceLinks);
  };

  const handleSwitchAdd = (site, name) => {
    const node = { type: "Switch", site, name };
    const { newSliceNodes, newSliceLinks } = builder.addSwitch(node, graphID, sliceNodes, sliceLinks);
    setSliceNodes(newSliceNodes);
    setSliceLinks(newSliceLinks);
  };

  const handleLinkAdd = (type, name) => {
    const { newSliceNodes, newSliceLinks } = builder.addLink(type, name, selectedCPs, graphID, sliceNodes, sliceLinks);
    setSliceNodes(newSliceNodes);
    setSliceLinks(newSliceLinks);
    setSelectedCPs([]);
  };

  const handleVMUpdate = (data) => {
    const updated_nodes = editor.updateVM(data, sliceNodes);
    setSliceNodes(updated_nodes);
    toast.success("VM updated successfully.")
  };

  const handleFPUpdate = (data) => {
    const updated_nodes = editor.updateFP(data, sliceNodes);
    setSliceNodes(updated_nodes);
    toast.success("Facility Port updated successfully.")
  };

  const handleSingleComponentAdd = (data) => {
    const vm_id = parseInt(selectedData.id);
    const vm_node = sliceNodes.filter(node => node.id === vm_id)[0];
    const node = { type: vm_node.Type, site: vm_node.Site, name: vm_node.Name };
    const component_node_id = builder.generateID(sliceNodes);
    const component_link_id = builder.generateID(sliceLinks);
    const [nodes, links] = builder.addComponent(node, data, graphID, parseInt(selectedData.id), component_node_id, component_link_id);
    const clonedNodes = _.clone(sliceNodes);
    const clonedLinks = _.clone(sliceLinks);
    for (const node of nodes) clonedNodes.push(node);
    for (const link of links) clonedLinks.push(link);
    setSliceNodes(clonedNodes);
    setSliceLinks(clonedLinks);
  };

  const generatePublicKeys = () => {
    const keys = [];
    const keyNames = [];
    for (const key of sliverKeys) {
      if (selectedKeyIDs.includes(key.uuid)) {
        keys.push(`${key.ssh_key_type} ${key.public_key} ${key.comment}`);
        keyNames.push(key.comment);
      }
    }
    return { keys, keyNames };
  };

  const handleCreateSlice = async () => {
    handleSaveDraft("noMessage");
    setShowSliceSpinner(true);

    const pubKeys = generatePublicKeys();
    const requestData = {
      name: sliceName,
      sshKeys: pubKeys.keys,
      ...(leaseEndTime) && { leaseEndTime },
      ...(leaseStartTime) && { leaseStartTime },
      json: generateSliceJSON(),
      sshKeyNames: pubKeys.keyNames,
    };

    const tokenResult = await autoCreateTokens(params.project_id);
    if (!tokenResult) {
      setShowSliceSpinner(false);
      return;
    }

    try {
      const { data: res } = await createSlice(requestData, tokenResult.id_token);
      let slice_id = res?.data?.[0]?.slice_id;
      if (!slice_id) {
        const { data: listRes } = await getSlices("mySlices", true);
        const match = (listRes?.data || []).find(s => s.name === sliceName);
        slice_id = match?.slice_id;
      }
      toast.success("Slice creation request submitted successfully.");
      if (slice_id) {
        router.push(`/experiments/slices/${slice_id}/${params.project_id}`);
      } else {
        router.push(`/experiments/slices`);
      }
    } catch (ex) {
      toast.error("Failed to create slice.");
      setShowSliceSpinner(false);
    }
  };

  const validationResult = validator.validateSlice(sliceName, selectedKeyIDs, sliceNodes);

  return (
    <div className="slice-page-container">
      {showSliceSpinner && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
          <SpinnerWithText text={"Creating Slice..."} />
        </div>
      )}
      {!showSliceSpinner && (
        <div>
          {/* Header */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "10px 0", marginBottom: 6,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: "var(--fp-ink)", margin: 0 }}>Slice Builder</h1>
              <a
                href={portalData.learnArticles.guideToSliceBuilder}
                target="_blank"
                rel="noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--fp-blue)", textDecoration: "none" }}
              >
                <HelpCircle size={14} /> User Guide
              </a>
            </div>
            <Link
              href={`/experiments/projects/${params.project_id}`}
              style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
                fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
                textDecoration: "none",
              }}
            >
              <LogIn size={14} /> Back to Project
            </Link>
          </div>

          {/* Main layout */}
          <div className="slice-builder-row" style={{ display: "flex", gap: 0 }}>
            {/* Left panel - Tabbed */}
            <div className="slice-builder-left" style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
              {/* Tab bar */}
              <div style={{ display: "flex", gap: 0, borderBottom: "2px solid var(--fp-border)", background: "var(--fp-surface)", flexShrink: 0 }}>
                {BUILDER_TABS.map(tab => (
                  <button key={tab.key} style={builderTabStyle(builderTab === tab.key)} onClick={() => setBuilderTab(tab.key)}>
                    <tab.icon size={13} /> {tab.label}
                  </button>
                ))}
              </div>

              {/* Scrollable tab content */}
              <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>

              {/* Permissions tab */}
              {builderTab === "permissions" && (
                <section style={{ background: "var(--fp-surface)" }}>
                  <a
                    href={portalData.learnArticles.guideToSliceBuilderSections["step1"]}
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: "none" }}
                  >
                    <div style={sectionHeader}>Project Permissions</div>
                  </a>
                  <div style={sectionBody}>
                    <ProjectTags project={project} tags={projectTags} showSpinner={showProjectSpinner} />
                  </div>
                </section>
              )}

              {/* Topology tab */}
              {builderTab === "topology" && (
                <TopologyPanel
                  resources={parsedResources}
                  nodes={sliceNodes}
                  links={sliceLinks}
                  projectTags={projectTags}
                  facilityPorts={facilityPorts}
                  selectedCPs={selectedCPs}
                  showResourceSpinner={showResourceSpinner}
                  onVMAdd={handleVMAdd}
                  onFacilityAdd={handleFacilityAdd}
                  onSwitchAdd={handleSwitchAdd}
                  onLinkAdd={handleLinkAdd}
                  onCPRemove={handleCPRemove}
                  onJsonUpload={handleJsonUpload}
                  selectedData={selectedData}
                  onNodeSelect={handleNodeSelect}
                  onClearSelection={handleClearSelection}
                  onVMUpdate={handleVMUpdate}
                  onFPUpdate={handleFPUpdate}
                  onNodeDelete={handleNodeDelete}
                  onSingleComponentAdd={handleSingleComponentAdd}
                  onConnectionPointSelect={handleCPAdd}
                />
              )}

              {/* Launch tab */}
              {builderTab === "launch" && (
                <section style={{ background: "var(--fp-surface)" }}>
                  <a
                    href={portalData.learnArticles.guideToSliceBuilderSections["step4"]}
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: "none" }}
                  >
                    <div style={sectionHeader}>Create Slice</div>
                  </a>
                  <div style={sectionBody}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      {/* Slice Name */}
                      <div>
                        <label style={labelStyle}>Slice Name</label>
                        <input
                          style={inputStyle}
                          onChange={handleSliceNameChange}
                          value={sliceName}
                        />
                      </div>

                      {/* Lease Times */}
                      <div>
                        <label style={labelStyle}>Lease Start Time</label>
                        <CalendarDateTime
                          id="sliceBuilderCalendar1"
                          name="sliceBuilderCalendar"
                          offset={0}
                          time={leaseStartTime && leaseStartTime.toString().replace(/-/g, "/")}
                          onTimeChange={handleLeaseStartChange}
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Lease End Time</label>
                        <CalendarDateTime
                          id="sliceBuilderCalendar2"
                          name="sliceBuilderCalendar"
                          offset={1}
                          time={leaseEndTime.toString().replace(/-/g, "/")}
                          onTimeChange={handleLeaseEndChange}
                        />
                      </div>

                      {/* SSH Keys */}
                      <div>
                        <label style={{ ...labelStyle, marginBottom: 4 }}>SSH Keys</label>
                        {showKeySpinner && <SpinnerWithText text={"Loading SSH Keys..."} />}
                        {sliverKeys.length > 0 && !showKeySpinner && (
                          <SliverKeyMultiSelect
                            id="selectSshKey"
                            name="selectSshKey"
                            keys={sliverKeys}
                            selectedKeyIDs={selectedKeyIDs}
                            onKeyCheck={handleKeyCheck}
                          />
                        )}
                        {sliverKeys.length === 0 && !showKeySpinner && (
                          <div style={{
                            border: "1px solid var(--fp-gold-tint-border)", background: "var(--fp-gold-tint-fill)",
                            padding: "8px 12px", fontSize: 12, color: "var(--fp-status-warning-fg)",
                          }}>
                            <div style={{ marginBottom: 8 }}>
                              Please generate or upload sliver key from{" "}
                              <Link href="/experiments/ssh-keys" target="_blank" rel="noopener noreferrer"
                                style={{ color: "var(--fp-blue)", fontWeight: 600 }}>
                                Manage SSH Keys
                              </Link>
                              {" "}first. Then click the refresh button.
                            </div>
                            <button
                              type="button"
                              onClick={() => refreshSSHKey()}
                              style={{
                                display: "inline-flex", alignItems: "center", gap: 5,
                                border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
                                fontSize: 12, fontWeight: 600, padding: "0 10px", height: 30,
                                cursor: "pointer",
                              }}
                            >
                              <RefreshCw size={13} /> Refresh Keys
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Create Slice Button */}
                      <button
                        type="button"
                        disabled={!validationResult.isValid}
                        onClick={() => handleCreateSlice()}
                        title="The slice graph will be automatically saved to Draft when creating slice."
                        style={{
                          width: "100%",
                          border: "1px solid #1E7A45",
                          color: "#fff",
                          background: "#1E7A45",
                          fontSize: 13,
                          fontWeight: 600,
                          padding: "0 16px",
                          height: 36,
                          cursor: validationResult.isValid ? "pointer" : "not-allowed",
                          opacity: validationResult.isValid ? 1 : 0.5,
                        }}
                      >
                        Create Slice
                      </button>
                    </div>
                  </div>
                </section>
              )}
              </div>{/* end scrollable tab content */}
            </div>

            {/* Right panel - Graph only */}
            <div className="slice-builder-right">
              <Graph
                isNewSlice={true}
                elements={generateGraphElements()}
                sliceName={sliceName === "" ? "new-slice" : sliceName}
                defaultSize={{ "width": 0.55, "height": 0.95, "zoom": 1 }}
                onNodeSelect={handleNodeSelect}
                onSaveDraft={() => handleSaveDraft("withMessage")}
                onUseDraft={handleUseDraft}
                onClearGraph={handleClearGraph}
                onSaveJSON={handleSaveJSON}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default NewSliceForm;
