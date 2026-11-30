"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import moment from "moment";
import Link from "next/link";
import { toast } from "react-toastify";
import { LogIn, HelpCircle } from "lucide-react";
import { saveAs } from "file-saver";

// components
import DeleteModal from "@/components/common/DeleteModal";
import SpinnerWithText from "@/components/common/SpinnerWithText";
import CountdownTimer from "@/components/common/CountdownTimer";
import Graph from "@/components/SliceViewer/Graph";
import SliceViewerErrorBoundary from "@/components/SliceViewer/SliceViewerErrorBoundary";
import TerminalFormModal from "@/components/SliceViewer/TerminalFormModal";
import DetailForm from "@/components/SliceViewer/DetailForm";
import ErrorMessageAccordion from "@/components/SliceViewer/ErrorMessageAccordion";
import SliceTableView from "@/components/SliceViewer/SliceTableView";

// utils
import { autoCreateTokens } from "@/utils/manageTokens";

// services
import {
  getSliceById,
  deleteSlice,
  extendSlice,
  installEphemeralKey
} from "@/services/sliceService";
import sliceParser from "@/services/parser/sliceParser";
import sliceErrorParser from "@/services/parser/sliceErrorParser";
import { generateKeyPairs } from "@/services/sshKeyService";

// data
import portalData from "@/services/portalData.json";

/* ── Tinted state badges (LoomAI-inspired rgba pattern) ── */
const stateColors = {
  "Nascent":        { bg: "rgba(27,58,92,0.12)",   color: "var(--fp-ink)" },
  "StableOK":       { bg: "rgba(30,122,69,0.12)",  color: "var(--fp-status-success-fg)" },
  "StableError":    { bg: "rgba(212,160,23,0.12)", color: "#B8860B" },
  "AllocatedOK":    { bg: "rgba(30,122,69,0.12)",  color: "var(--fp-status-success-fg)" },
  "AllocatedError":  { bg: "rgba(212,160,23,0.12)", color: "#B8860B" },
  "Closing":        { bg: "rgba(155,163,174,0.12)", color: "var(--fp-muted)" },
  "Dead":           { bg: "rgba(155,163,174,0.12)", color: "var(--fp-muted)" },
  "Configuring":    { bg: "rgba(26,115,181,0.12)",  color: "var(--fp-blue)" },
  "Modifying":      { bg: "rgba(26,115,181,0.12)",  color: "var(--fp-blue)" },
  "ModifyError":    { bg: "rgba(212,160,23,0.12)", color: "#B8860B" },
  "ModifyOK":       { bg: "rgba(30,122,69,0.12)",  color: "var(--fp-status-success-fg)" },
};

const btnBack = {
  border: "1px solid var(--fp-blue)",
  color: "var(--fp-blue)",
  background: "var(--fp-surface)",
  fontSize: 12,
  fontWeight: 600,
  padding: "0 12px",
  height: 32,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  whiteSpace: "nowrap",
};

/* ── Sub-view tab styling ── */
const SUB_VIEWS = [
  { key: "topology", label: "Topology" },
  { key: "table", label: "Table" },
];

const subTabStyle = (active) => ({
  padding: "6px 16px",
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

function SliceViewer() {
  const params = useParams();

  const [elements, setElements] = useState([]);
  const [slice, setSlice] = useState({
    "graph_id": "",
    "lease_end_time": "",
    "slice_id": "",
    "model": "",
    "name": "Slice Viewer",
    "state": "StableOK"
  });
  const [errors, setErrors] = useState([]);
  const [selectedData, setSelectedData] = useState(null);
  const [leaseStartTime, setLeaseStartTime] = useState("");
  const [leaseEndTime, setLeaseEndTime] = useState("");
  const [hasProject, setHasProject] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [spinnerText, setSpinnerText] = useState("");
  const [ephemeralKey, setEphemeralKey] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [subView, setSubView] = useState("topology");

  useEffect(() => {
    const fetchSlice = async () => {
      setShowSpinner(true);
      setSpinnerText("Loading slice...");
      try {
        await autoCreateTokens(params.project_id);
        const { data: res } = await getSliceById(params.slice_id);
        const sliceData = res.data[0];
        setElements(sliceParser(sliceData["model"]));
        setSlice(sliceData);
        setLeaseStartTime(sliceData.lease_start_time ?? "");
        if (sliceData.lease_end_time) {
          const rawLeaseEnd = moment(sliceData.lease_end_time, ["YYYY-MM-DD HH:mm:ss ZZ", "YYYY-MM-DD HH:mm:ss Z", moment.ISO_8601]).format();
          if (rawLeaseEnd !== "Invalid date") {
            const leDate = rawLeaseEnd.substring(0, 10);
            const leTime = rawLeaseEnd.substring(11, 19);
            const leOffset = rawLeaseEnd.substring(19).replace(":", "");
            setLeaseEndTime([leDate, leTime, leOffset].join(" "));
          }
        }
        setErrors(sliceErrorParser(sliceData["model"]));
        setShowSpinner(false);
        setSpinnerText("");
      } catch (err) {
        toast.error("User's credential is expired. Please re-login.");
        setShowSpinner(false);
        setSpinnerText("");
      }
    };
    fetchSlice();
  }, [params.slice_id, params.project_id]);

  const generateEphemeralKey = async () => {
    const sliverId = selectedData && selectedData.properties && selectedData.properties.sliverId;
    try {
      const { data: res } = await generateKeyPairs("sliver", `ephemeral-key-${sliverId}`,
      `ephemeral key to web ssh, sliver ${sliverId}`, false);
      setEphemeralKey(res.results[0]);
      await installEphemeralKey(sliverId, res.results[0].public_openssh);
    } catch (err) {
      toast.error("Failed to generate and install ephemeral key. Please try again or input your key.")
    }
  };

  const handleDeleteSlice = async (id) => {
    setShowSpinner(true);
    setSpinnerText("Deleting Slice");
    try {
      await autoCreateTokens(params.project_id);
      await deleteSlice(id);
      toast.success("Slice deleted successfully.");
      setSlice(prev => ({ ...prev, state: "Closing" }));
      setShowSpinner(false);
      setSpinnerText("");
    } catch (err) {
      toast.error("Failed to delete the slice.");
      setShowSpinner(false);
      setSpinnerText("");
    }
  };

  const handleNodeSelect = (data) => {
    setSelectedData(data);
  };

  const clearSelectedData = () => {
    setSelectedData(null);
  };

  const handleSaveJSON = () => {
    var jsonBlob = new Blob([ JSON.stringify(slice) ], { type: 'application/javascript;charset=utf-8' });
    saveAs( jsonBlob, `${slice.name}.json` );
  };

  const handleLeaseEndChange = (value) => {
    const inputTime = moment(value).format();
    const date = inputTime.substring(0, 10);
    const time = inputTime.substring(11, 19);
    const offset = inputTime.substring(19).replace(":", "");
    const outputTime = [date, time, offset].join(" ");
    setLeaseEndTime(outputTime);
  };

  const handleSliceExtend = async () => {
    setShowSpinner(true);
    setSpinnerText("Extending slice...");
    try {
      await autoCreateTokens(params.project_id);
      await extendSlice(slice.slice_id, leaseEndTime);
      toast.success("Slice has been successfully renewed.");
      setSlice(prev => ({ ...prev, state: "Modifying" }));
      setShowSpinner(false);
      setSpinnerText("");
    } catch (err) {
      toast.error("Failed to renew the slice.");
      const rawReset = moment(slice.lease_end_time, ["YYYY-MM-DD HH:mm:ss ZZ", "YYYY-MM-DD HH:mm:ss Z", moment.ISO_8601]).format();
      const rlDate = rawReset.substring(0, 10);
      const rlTime = rawReset.substring(11, 19);
      const rlOffset = rawReset.substring(19).replace(":", "");
      setLeaseEndTime([rlDate, rlTime, rlOffset].join(" "));
      setShowSpinner(false);
      setSpinnerText("");
    }
  };

  const sc = stateColors[slice.state] || { bg: "rgba(155,163,174,0.12)", color: "var(--fp-muted)" };
  let showSlice = !showSpinner && hasProject;

  return(
    <SliceViewerErrorBoundary
      slice={slice}
      leaseStartTime={leaseStartTime}
      leaseEndTime={leaseEndTime}
      onLeaseEndChange={handleLeaseEndChange}
      onSliceExtend={handleSliceExtend}
    >
      <div className="slice-page-container">
        <TerminalFormModal
          data={selectedData}
          ephemeralKey={ephemeralKey}
          onGenerateEphemeralKey={generateEphemeralKey}
          show={showModal}
          onHide={() => setShowModal(false)}
        />
        {showSpinner && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
            <SpinnerWithText text={spinnerText} />
          </div>
        )}
        {showSlice && (
          <div className="slice-viewer-container" style={{ marginBottom: 24 }}>
            {/* Header */}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, margin: "8px 0 12px" }}>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--fp-ink)", margin: 0 }}>
                  {slice.name}
                </h1>
                <span style={{
                  background: sc.bg,
                  color: sc.color,
                  fontSize: 11,
                  fontWeight: 600,
                  padding: "3px 10px",
                  letterSpacing: ".03em",
                }}>
                  {slice.state}
                </span>
                <a
                  href={portalData.learnArticles.guideToSliceBuilderSections["states"]}
                  target="_blank"
                  rel="noreferrer"
                  title="Learn about slice states"
                >
                  <HelpCircle size={15} color="#9BA3AE" />
                </a>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                {["StableOK", "ModifyOK", "StableError", "ModifyError", "AllocatedOK", " AllocatedError"].includes(slice.state) && (
                  <DeleteModal
                    name={"Delete Slice"}
                    text={'Are you sure you want to delete this slice? This process cannot be undone but you can find deleted slices by checking the "Include Dead Slices" radio button on Experiments -> Slices page.'}
                    id={"delete-a-slice"}
                    onDelete={() => handleDeleteSlice(slice.slice_id)}
                    btnStyle={{
                      border: "1px solid #D9534F",
                      color: "#D9534F",
                      background: "var(--fp-surface)",
                      fontSize: 12,
                      fontWeight: 600,
                      padding: "0 12px",
                      height: 32,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  />
                )}
                <Link href="/experiments/slices">
                  <button type="button" style={btnBack}>
                    <LogIn size={14} />
                    Back to Slice List
                  </button>
                </Link>
              </div>
            </div>

            {/* Sub-view tabs */}
            <div style={{ display: "flex", gap: 0, borderBottom: "2px solid var(--fp-border)", marginBottom: 12 }}>
              {SUB_VIEWS.map(sv => (
                <button key={sv.key} style={subTabStyle(subView === sv.key)} onClick={() => setSubView(sv.key)}>
                  {sv.label}
                </button>
              ))}
            </div>

            {/* Countdown / Errors */}
            {["Configuring", "Modifying"].includes(slice.state) && (
              <CountdownTimer
                text={"This slice is provisioning now."}
                interval={30}
              />
            )}
            {(["Closing", "Dead", "StableError", "ModifyError"].includes(slice.state)
              && errors.length > 0) && (
              <ErrorMessageAccordion
                state={slice.state}
                errors={errors}
              />
            )}

            {/* Topology sub-view — kept mounted so Cytoscape doesn't crash on remount */}
            <div style={{ display: subView === "topology" ? "flex" : "none", alignItems: "stretch", height: "calc(100vh - 200px)", gap: 16 }} className="slice-viewer-layout">
              {elements.length > 0 && (
                <Graph
                  className="flex-grow-1"
                  isNewSlice={false}
                  sliceState={slice.state}
                  elements={elements}
                  sliceName={slice.name}
                  defaultSize={{"width": 0.76, "height": 0.85, "zoom": 1}}
                  onNodeSelect={handleNodeSelect}
                  onSaveJSON={handleSaveJSON}
                />
              )}
              {elements.length > 0 && (
                <div className="slice-detail-panel" style={{ width: 380, flexShrink: 0, alignSelf: "stretch", overflowY: "auto" }}>
                  <DetailForm
                    slice={slice}
                    leaseStartTime={leaseStartTime}
                    leaseEndTime={leaseEndTime}
                    data={selectedData}
                    key={selectedData && selectedData.properties &&
                      `${selectedData.properties.class}-${selectedData.properties.name}`}
                    clearSelectedData={() => clearSelectedData()}
                    onLeaseEndChange={handleLeaseEndChange}
                    onSliceExtend={handleSliceExtend}
                    onOpenModal={() => setShowModal(true)}
                  />
                </div>
              )}
            </div>

            {/* Table sub-view */}
            {subView === "table" && (
              <div style={{ minHeight: "calc(100vh - 240px)" }}>
                <SliceTableView
                  sliceModel={slice.model}
                  sliceState={slice.state}
                  onNodeSelect={handleNodeSelect}
                  onOpenModal={(vm) => {
                    setSelectedData({ properties: { name: vm.name, type: vm.type, site: vm.site, MgmtIp: vm.mgmtIp, ImageRef: vm.imageRef, sliverId: vm.id, class: vm.type } });
                    setShowModal(true);
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </SliceViewerErrorBoundary>
  )
}

export default SliceViewer;
