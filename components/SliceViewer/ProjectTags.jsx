import React from 'react';
import SpinnerWithText from "../../components/common/SpinnerWithText";
import { default as portalData } from "../../services/portalData.json";
import Link from "next/link";
import { HelpCircle } from "lucide-react";

const tagKeyValuePairs = {
  "VM.NoLimitCPU": "allows to create VMs with more than 2 CPU cores",
  "VM.NoLimitRAM": "allows to create VMs with more than 10 GB of RAM",
  "VM.NoLimitDisk": "allows to create VMs with more than 10 GB of disk",
  "VM.NoLimit": "VM.NoLimitCPU | VM.NoLimitRAM | VM.NoLimitDisk",
  "Component.GPU": "allows to provision and attach GPU components",
  "Component.FPGA": "allows to provision and attach FPGA components",
  "Component.SmartNIC": "allows to provision and attach 25G and 100G dedicated SmartNIC components",
  "Component.Storage": "allows to create and attach rotating storage",
  "Component.NVME": "allows to provision and attach NVME components",
  "Net.NoLimitBW": "allows to provision links over 10 Gbps",
  "Net.Peering": "allows to create slices with public peering",
  "Net.PortMirroring": "allows to create slices that include port mirroring",
  "Net.AllFacilityPorts": "allows to create slices with any stitchport",
  "Slice.Multisite": "allows to create slices spanning multiple sites",
  "Slice.Measurements": "allows to provision measurement VMs",
  "Slice.NoLimitLifetime": "allows to create slices with a lifetime beyond default limit X time units without the need to renew",
  "Net.FacilityPort.RENCI-GSU": "RENCI Development",
  "Net.FacilityPort.RENCI-Chameleon": "RENCI Development",
  "Net.FacilityPort.Chameleon-StarLight": "Chameleon-StarLight Production",
  "Net.FacilityPort.ESnet-StarLight": "ESnet-StarLight Production",
  "Net.FacilityPort.Internet2-StarLight": "Internet2-StarLight Production"
};

const labelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: "var(--fp-ink)",
  padding: "8px 12px",
  borderBottom: "1px solid var(--fp-border-soft)",
  width: 120,
  verticalAlign: "top",
};

const valueStyle = {
  fontSize: 12,
  color: "var(--fp-ink-body)",
  padding: "8px 12px",
  borderBottom: "1px solid var(--fp-border-soft)",
};

export default function SliceViewerProjectTags({ project, tags, showSpinner }) {
  return (
    <div>
      {showSpinner ? (
        <SpinnerWithText text={"Loading project permissions..."} />
      ) : (
        <div style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <td style={labelStyle}>Project</td>
                <td style={valueStyle}>
                  <Link href={`/projects/${project.uuid}`} style={{ color: "var(--fp-blue)", textDecoration: "none" }}>
                    {project.name}
                  </Link>
                </td>
              </tr>
              <tr>
                <td style={labelStyle}>
                  <a
                    href={`${portalData.learnArticles.guideToProjectPermissions}#project-permissions`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "var(--fp-blue)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}
                  >
                    Permissions
                    <HelpCircle size={13} />
                  </a>
                </td>
                <td style={valueStyle}>
                  {tags.length === 0 ? (
                    <span style={{ fontSize: 12, color: "var(--fp-muted)" }}>
                      This project has no{" "}
                      <a
                        href={`${portalData.learnArticles.guideToProjectPermissions}#project-permissions`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: "var(--fp-blue)" }}
                      >
                        permission tags
                      </a>
                      . Please use only SharedNICs and L2Bridge for this slice.
                    </span>
                  ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {tags.map(tag => (
                        <span
                          key={`project-tag-${tag}`}
                          title={tagKeyValuePairs[tag]}
                          style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            color: "#fff",
                            background: "#2196C9",
                            padding: "2px 7px",
                            cursor: "default",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
