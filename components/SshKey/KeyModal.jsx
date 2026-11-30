import { useState, useEffect } from "react";
import { AlertTriangle, Download, Key, X } from "lucide-react";

const KeyModal = ({ data, name }) => {
  const [show, setShow] = useState(false);
  const [private_key, setPrivateKey] = useState("");
  const [public_key, setPublicKey] = useState("");

  const handleClose = () => {
    window.location.reload();
    setShow(false);
    setPrivateKey("");
    setPublicKey("");
  };

  useEffect(() => {
    setShow(Object.keys(data).length !== 0);
    setPrivateKey(data.private_openssh);
    setPublicKey(data.public_openssh);
  }, [data]);

  if (!show) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1050,
      }}
      onClick={handleClose}
    >
      <div
        style={{
          background: "var(--fp-surface)",
          border: "1px solid var(--fp-border)",
          width: "100%",
          maxWidth: 480,
          boxShadow: "0 4px 24px rgba(27,58,92,.14)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "12px 14px",
          borderBottom: "1px solid var(--fp-border)",
          background: "var(--fp-surface-alt)",
        }}>
          <Key size={14} color="#1A73B5" strokeWidth={1.6} />
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--fp-ink)", flex: 1 }}>Generated Key Pair</span>
          <button
            type="button"
            onClick={handleClose}
            style={{
              background: "transparent",
              border: 0,
              cursor: "pointer",
              color: "var(--fp-faint)",
              display: "flex",
              alignItems: "center",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--fp-ink-body)", width: 80 }}>Private Key</span>
            <a
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(private_key)}`}
              download={`${name}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "transparent",
                border: "1px solid var(--fp-blue-tint-border)",
                color: "var(--fp-blue)",
                fontSize: 11,
                fontWeight: 600,
                padding: "5px 9px",
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              <Download size={13} strokeWidth={1.5} />
              Download
            </a>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--fp-ink-body)", width: 80 }}>Public Key</span>
            <a
              href={`data:text/plain;charset=utf-8,${encodeURIComponent(public_key)}`}
              download={`${name}.pub`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "transparent",
                border: "1px solid var(--fp-blue-tint-border)",
                color: "var(--fp-blue)",
                fontSize: 11,
                fontWeight: 600,
                padding: "5px 9px",
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              <Download size={13} strokeWidth={1.5} />
              Download
            </a>
          </div>

          {/* Warning */}
          <div style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 8,
            border: "1px solid var(--fp-gold-tint-border)",
            background: "var(--fp-gold-tint-fill)",
            padding: "10px 12px",
            marginTop: 4,
          }}>
            <AlertTriangle size={14} color="#8A6D00" style={{ flex: "0 0 14px", marginTop: 2 }} />
            <span style={{ fontSize: 11.5, color: "var(--fp-status-warning-fg)", lineHeight: 1.5 }}>
              The private key will be no longer accessible through the portal once you close this window. Please download and keep your private keys safe.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeyModal;
