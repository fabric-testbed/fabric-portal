import React from 'react'
import CopyButton from "../common/CopyButton";
import Link from "next/link";
import { default as portalData } from "../../services/portalData.json";
import utcToLocalTimeParser from "../../utils/utcToLocalTimeParser.js";
import CalendarDateTime from "../common/CalendarDateTime.jsx";
import { HelpCircle, Hand } from "lucide-react";

const labelStyle = {
  fontSize: 12,
  fontWeight: 500,
  color: "#1B3A5C",
  marginBottom: 2,
  display: "block",
};

const disabledInputStyle = {
  width: "100%",
  height: 32,
  border: "1px solid #E2E6EA",
  padding: "0 8px",
  fontSize: 12,
  color: "#5A6370",
  background: "#F7F9FB",
  outline: "none",
  cursor: "not-allowed",
};

const sectionHeader = {
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: ".06em",
  textTransform: "uppercase",
  color: "#1B3A5C",
  padding: "9px 12px",
  borderBottom: "1px solid #E2E6EA",
  background: "#F7F9FB",
};

const fieldGroup = {
  marginBottom: 10,
};

const btnBlue = {
  border: "1px solid #1A73B5",
  color: "#1A73B5",
  background: "#fff",
  fontSize: 11,
  fontWeight: 600,
  padding: "0 10px",
  height: 28,
  cursor: "pointer",
  whiteSpace: "nowrap",
};

const sshBox = {
  width: "100%",
  fontSize: 12,
  fontFamily: "'JetBrains Mono', monospace",
  background: "#2b373b",
  color: "#d6d6d6",
  padding: "6px 8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 6,
};

function sshCommandforVM(managementIp, imageRef) {
  const usernameBasedOnImage = portalData.usernameOnImageMapping[imageRef.split(",")[0]];
  return `ssh -F <path to SSH config file> -i <path to private sliver key> ${usernameBasedOnImage}@${managementIp}`;
}

function sshCommandforSwitch(managementIp) {
  return `ssh -F <path to SSH config file> -i <path to private sliver key> fabric@${managementIp}`;
}

export default function DetailForm({ slice, data, leaseStartTime, leaseEndTime, onLeaseEndChange, onSliceExtend, clearSelectedData, onOpenModal }) {
  return (
    <div style={{ border: "1px solid #E2E6EA", background: "#fff", height: "100%" }}>
      <form>
        <div style={sectionHeader}>Details</div>
        <div style={{ padding: 12 }}>
          {!data && (
            <div style={{ fontSize: 12, color: "#1A73B5", background: "#EAF4FB", border: "1px solid #CFE4F5", padding: "8px 10px", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
              <Hand size={15} />
              Click an element on the topology to view details.
            </div>
          )}

          {!data && (
            <div>
              {slice.project_name && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>Project</label>
                  <div style={{ ...disabledInputStyle, display: "flex", alignItems: "center", height: "auto", minHeight: 32, cursor: "default" }}>
                    <Link href={`/projects/${slice.project_id}`} style={{ color: "#1A73B5", fontSize: 12 }}>{slice.project_name}</Link>
                  </div>
                </div>
              )}
              <div style={fieldGroup}>
                <label style={labelStyle}>Lease Start at</label>
                <div style={{ ...disabledInputStyle, display: "flex", alignItems: "center", height: "auto", minHeight: 32, cursor: "default" }}>
                  {utcToLocalTimeParser(leaseStartTime)}
                </div>
              </div>
              <div style={fieldGroup}>
                <label style={{ ...labelStyle, display: "flex", alignItems: "center", gap: 4 }}>
                  Lease End at
                  {slice.state === "StableOK" && (
                    <span title="You can extend up to 15 days as of now.">
                      <HelpCircle size={13} color="#9BA3AE" />
                    </span>
                  )}
                </label>
                {slice.state !== "StableOK" && (
                  <div style={{ ...disabledInputStyle, display: "flex", alignItems: "center", height: "auto", minHeight: 32, cursor: "default" }}>
                    {leaseEndTime ? leaseEndTime.substring(0, 19) : ""}
                  </div>
                )}
                {leaseEndTime && slice.state === "StableOK" && (
                  <div>
                    <div style={{ marginBottom: 6 }}>
                      <CalendarDateTime
                        key={`sliceViewerCalendar-${leaseEndTime}`}
                        id="sliceViewerCalendar"
                        name="sliceViewerCalendar"
                        offset={-1}
                        onTimeChange={onLeaseEndChange}
                        time={new Date(leaseEndTime.substring(0, 19).replace(/-/g, "/"))}
                      />
                    </div>
                    <button type="button" onClick={onSliceExtend} style={btnBlue}>
                      Extend
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {data && data.properties && data.properties.class === "CompositeNode" && (
            <div style={fieldGroup}>
              <label style={labelStyle}>Site Name</label>
              <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
            </div>
          )}

          {data && data.properties && data.properties.type === "VM" && (
            <div>
              <div style={fieldGroup}>
                <label style={labelStyle}>VM Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              {data.properties.MgmtIp && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>Management IP Address</label>
                  <input type="text" style={disabledInputStyle} defaultValue={data.properties.MgmtIp} disabled />
                </div>
              )}
              {data.properties.MgmtIp && data.properties.ImageRef && (
                <div style={fieldGroup}>
                  <label style={{ ...labelStyle, display: "flex", alignItems: "center", gap: 6 }}>
                    SSH Command
                    <a href={`${portalData.learnArticles.guideToLoginToFabricVMs}#project-permissions`} target="_blank" rel="noreferrer">
                      <HelpCircle size={13} color="#9BA3AE" />
                    </a>
                    {slice.state === "StableOK" && (
                      <button type="button" onClick={onOpenModal} style={{ ...btnBlue, marginLeft: 2 }}>
                        Connect to VM
                      </button>
                    )}
                  </label>
                  <div style={sshBox}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {sshCommandforVM(data.properties.MgmtIp, data.properties.ImageRef)}
                    </span>
                    <CopyButton
                      id={sshCommandforVM(data.properties.MgmtIp, data.properties.ImageRef)}
                      showCopiedValue={false}
                    />
                  </div>
                </div>
              )}
              <div style={fieldGroup}>
                <label style={labelStyle}>Cores</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.capacities?.core > 0 ? data.capacities.core : "configuring"} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>RAM (GB)</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.capacities?.ram > 0 ? data.capacities.ram : "configuring"} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Disk (GB)</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.capacities?.disk > 0 ? data.capacities.disk : "configuring"} disabled />
              </div>
            </div>
          )}

          {data && data.properties && data.properties.type === "Switch" && (
            <div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Switch Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              {data.properties.MgmtIp && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>Management IP Address</label>
                  <input type="text" style={disabledInputStyle} defaultValue={data.properties.MgmtIp} disabled />
                </div>
              )}
              {data.properties.MgmtIp && (
                <div style={fieldGroup}>
                  <label style={{ ...labelStyle, display: "flex", alignItems: "center", gap: 6 }}>
                    SSH Command
                    {slice.state === "StableOK" && (
                      <button type="button" onClick={onOpenModal} style={{ ...btnBlue, marginLeft: 2 }}>
                        Connect to Switch
                      </button>
                    )}
                  </label>
                  <div style={sshBox}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {sshCommandforSwitch(data.properties.MgmtIp)}
                    </span>
                    <CopyButton
                      id={sshCommandforSwitch(data.properties.MgmtIp)}
                      showCopiedValue={false}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {data && data.properties && data.properties.type === "Facility" && (
            <div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Facility Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
            </div>
          )}

          {data && data.properties && data.properties.class === "Component" && (
            <div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Component Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Model</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.model} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Detail</label>
                <textarea disabled style={{ ...disabledInputStyle, height: "auto", padding: "6px 8px", resize: "vertical" }} placeholder={data.properties.detail} />
              </div>
            </div>
          )}

          {data && data.properties && data.properties.class === "ConnectionPoint" && data.properties.type && data.properties.type !== "FacilityPort" && (
            <div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Connection Point Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
              {data.properties.mac && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>MAC Address</label>
                  <input type="text" style={disabledInputStyle} defaultValue={data.properties.mac} disabled />
                </div>
              )}
              {data.capacities && data.capacities.bw && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>Bandwidth</label>
                  <input type="number" style={disabledInputStyle} defaultValue={data.capacities.bw} disabled />
                </div>
              )}
            </div>
          )}

          {data && data.properties && data.properties.type && data.properties.type === "FacilityPort" && (
            <div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Facility Port Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
              {data.capacities.bw && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>Bandwidth</label>
                  <input type="number" style={disabledInputStyle} defaultValue={data.capacities.bw} disabled />
                </div>
              )}
              {data.labels && data.labels.vlan && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>VLAN</label>
                  <input type="number" style={disabledInputStyle} defaultValue={data.labels.vlan} disabled />
                </div>
              )}
            </div>
          )}

          {data && data.properties && data.properties.class === "NetworkService" && (
            <div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Network Service Name</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.name} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Type</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.type} disabled />
              </div>
            </div>
          )}

          {data && (
            <button type="button" onClick={() => clearSelectedData()} style={{ ...btnBlue, marginTop: 6 }}>
              View Slice Details
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
