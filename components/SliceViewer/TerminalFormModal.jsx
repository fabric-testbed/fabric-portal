"use client";
import { useState } from "react";
import checkPortalType from "@/lib/permissions/checkPortalType";
import SpinnerWithText from "../common/SpinnerWithText";
import { getSessionItem } from "@/utils/sessionCookies";
import { default as portalData } from "../../services/portalData.json";
import { Modal } from "react-bootstrap";
import { LogIn, HelpCircle, AlertTriangle } from "lucide-react";

const labelStyle = {
  fontSize: 12,
  fontWeight: 500,
  color: "var(--fp-ink)",
  marginBottom: 2,
  display: "flex",
  alignItems: "center",
  gap: 4,
};

const disabledInputStyle = {
  width: "100%",
  height: 32,
  border: "1px solid var(--fp-border)",
  padding: "0 8px",
  fontSize: 12,
  color: "var(--fp-muted)",
  background: "var(--fp-surface-alt)",
  outline: "none",
  cursor: "not-allowed",
};

const inputStyle = {
  width: "100%",
  border: "1px solid var(--fp-border)",
  padding: "6px 8px",
  fontSize: 12,
  color: "var(--fp-ink-body)",
  outline: "none",
  background: "var(--fp-surface)",
  resize: "vertical",
};

const sliverTooltipText = "Paste your private key value here. It will be used as authorization credential to log in to the web terminal and will be cleared from the browser storage afterwards.";
const bastionTooltipText = "Paste your private key value here. It will be used as authorization credential to log in to the web terminal and will be cleared from the browser storage afterwards.";

export default function TerminalFormModal({ data, ephemeralKey, onGenerateEphemeralKey, show, onHide }) {
  const [sliverPrivateKey, setSliverPrivateKey] = useState("");
  const [bastionPrivateKey, setBastionPrivateKey] = useState("");
  const [showSpinner, setShowSpinner] = useState(false);
  const [keySelectStatus, setKeySelectStatus] = useState("unselected");

  const handleSubmit = (e) => {
    e.preventDefault();
    const domain = "fabric-testbed.net";
    const credentials = {
      hostname: data.properties.MgmtIp,
      username: data.properties.ImageRef
        ? portalData.usernameOnImageMapping[data.properties.ImageRef.split(",")[0]]
        : "fabric",
      privatekey: sliverPrivateKey ? sliverPrivateKey : ephemeralKey.private_openssh,
    };
    const bastion_credentials = {
      hostname: portalData.bastionHostname,
      username: getSessionItem("bastionLogin"),
      privatekey: bastionPrivateKey,
    };
    const cred_string = btoa(unescape(encodeURIComponent(JSON.stringify(credentials))));
    const bast_string = btoa(unescape(encodeURIComponent(JSON.stringify(bastion_credentials))));
    document.cookie = `credentials=${cred_string};domain=${domain};SameSite=Strict;path=/`;
    document.cookie = `bastion-credentials=${bast_string};domain=${domain};SameSite=Strict;path=/`;
    setShowSpinner(true);
  };

  const closeModal = () => {
    setTimeout(() => {
      document.cookie = `credentials=nomore;domain=fabric-testbed.net;SameSite=Strict;expires=Thu, 01 Jan 1970 00:00:01 GMT;path=/`;
      document.cookie = `bastion-credentials=nomore;domain=fabric-testbed.net;SameSite=Strict;expires=Thu, 01 Jan 1970 00:00:01 GMT;path=/`;
    }, 10000);
    setSliverPrivateKey("");
    setBastionPrivateKey("");
    setShowSpinner(false);
    onHide();
  };

  const fieldGroup = { marginBottom: 10 };

  return (
    <Modal show={show} onHide={closeModal} centered>
      <Modal.Header closeButton>
        <Modal.Title style={{ fontSize: 15, fontWeight: 600, color: "var(--fp-ink)" }}>Connect to Web SSH App</Modal.Title>
      </Modal.Header>
      {showSpinner && (
        <Modal.Body>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px 0" }}>
            <SpinnerWithText text={"Connecting to VM..."} />
            <a
              href={portalData.webSshAppLinks[checkPortalType(window.location.href)]}
              target="_blank"
              rel="noopener noreferrer"
            >
              <button
                type="button"
                onClick={closeModal}
                style={{ border: "1px solid var(--fp-blue)", color: "#fff", background: "#1A73B5", fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32, cursor: "pointer", marginTop: 12, display: "flex", alignItems: "center", gap: 6 }}
              >
                <LogIn size={14} />
                Open Terminal
              </button>
            </a>
          </div>
        </Modal.Body>
      )}
      {!showSpinner && (
        <Modal.Body>
          {data && data.properties && (
            <form onSubmit={handleSubmit}>
              <div style={fieldGroup}>
                <label style={labelStyle}>Hostname</label>
                <input type="text" style={disabledInputStyle} defaultValue={data.properties.MgmtIp} disabled />
              </div>
              {data.properties.ImageRef && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>Username</label>
                  <input type="text" style={disabledInputStyle} defaultValue={portalData.usernameOnImageMapping[data.properties.ImageRef.split(",")[0]]} disabled />
                </div>
              )}
              <div style={fieldGroup}>
                <label style={labelStyle}>Bastion Hostname</label>
                <input type="text" style={disabledInputStyle} defaultValue={portalData.bastionHostname} disabled />
              </div>
              <div style={fieldGroup}>
                <label style={labelStyle}>Bastion Username</label>
                <input type="text" style={disabledInputStyle} defaultValue={getSessionItem("bastionLogin")} disabled />
              </div>
              <div style={{ fontSize: 12, color: "var(--fp-blue)", background: "var(--fp-blue-tint-fill)", border: "1px solid var(--fp-blue-tint-border)", padding: "8px 10px", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                <AlertTriangle size={15} />
                Your private keys will only be used to establish connection and will not be stored.
              </div>
              <div style={{ ...fieldGroup, marginBottom: 6 }}>
                <label style={labelStyle}>Please choose</label>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
                <label style={{ fontSize: 12, color: "var(--fp-ink-body)", display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="keyRadios"
                    value="copied"
                    checked={keySelectStatus === "copied"}
                    onChange={(e) => setKeySelectStatus(e.target.value)}
                    style={{ accentColor: "#1A73B5" }}
                  />
                  Input Sliver Private Key
                </label>
                <label style={{ fontSize: 12, color: "var(--fp-ink-body)", display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="keyRadios"
                    value="ephemeral"
                    checked={keySelectStatus === "ephemeral"}
                    onChange={(e) => setKeySelectStatus(e.target.value)}
                    onClick={() => onGenerateEphemeralKey()}
                    style={{ accentColor: "#1A73B5" }}
                  />
                  Generate and Install Ephemeral Key
                </label>
              </div>
              {keySelectStatus === "copied" && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>
                    Sliver Private Key
                    <span title={sliverTooltipText}>
                      <HelpCircle size={13} color="#9BA3AE" />
                    </span>
                  </label>
                  <textarea
                    style={inputStyle}
                    rows="3"
                    value={sliverPrivateKey}
                    onChange={(e) => setSliverPrivateKey(e.target.value)}
                  />
                </div>
              )}
              {keySelectStatus === "ephemeral" && (
                <div style={fieldGroup}>
                  <label style={labelStyle}>Ephemeral Sliver Private Key</label>
                  <textarea style={{ ...disabledInputStyle, height: "auto", padding: "6px 8px" }} rows="3" defaultValue={ephemeralKey.private_openssh} disabled />
                </div>
              )}
              <div style={fieldGroup}>
                <label style={labelStyle}>
                  Bastion Private Key
                  <span title={bastionTooltipText}>
                    <HelpCircle size={13} color="#9BA3AE" />
                  </span>
                </label>
                <textarea
                  style={inputStyle}
                  rows="3"
                  value={bastionPrivateKey}
                  onChange={(e) => setBastionPrivateKey(e.target.value)}
                />
              </div>
              <button
                type="submit"
                style={{ border: "1px solid var(--fp-blue)", color: "#fff", background: "#1A73B5", fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32, cursor: "pointer" }}
              >
                Connect
              </button>
            </form>
          )}
        </Modal.Body>
      )}
    </Modal>
  );
}
