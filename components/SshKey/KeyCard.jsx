import React from "react";
import DeleteModal from "../common/DeleteModal";
import { deleteKey } from "../../services/sshKeyService";
import { setSessionItem } from "../../utils/sessionCookies";
import toLocaleTime from "../../utils/toLocaleTime";
import { toast } from "react-toastify";
import { Key, Trash2 } from "lucide-react";

const generatePublicKey = (data) => {
  return JSON.stringify(`${data.ssh_key_type} ${data.public_key} ${data.comment}`, undefined, 4);
}

const handleDelete = async (uuid, type) => {
  try {
    await deleteKey(uuid);
    setSessionItem("sshKeyType", type === "bastion" ? "Bastion" : "Sliver");
    window.location.reload();
    toast.success("Successfully deleted.");
  }
  catch (err) {
    toast.error("Failed to delete the ssh key.");
  }
};

const getExpiryTag = (expiresOn) => {
  if (!expiresOn) return { label: "active", fg: "var(--fp-status-success-fg)", bg: "var(--fp-status-success-bg)" };
  const now = new Date();
  const exp = new Date(expiresOn);
  const daysLeft = (exp - now) / (1000 * 60 * 60 * 24);
  if (daysLeft < 0) return { label: "expired", fg: "var(--fp-status-error-fg)", bg: "var(--fp-danger-tint-fill)" };
  if (daysLeft < 30) return { label: "expires soon", fg: "var(--fp-status-warning-fg)", bg: "var(--fp-gold-tint-fill)" };
  return { label: "active", fg: "var(--fp-status-success-fg)", bg: "var(--fp-status-success-bg)" };
};

const KeyCard = ({ data, disableKeyDelete }) => {
  const expiry = getExpiryTag(data.expires_on);

  const rows = [
    { label: "Create Date", value: toLocaleTime(data.created_on), mono: true },
    { label: "Expiration", value: toLocaleTime(data.expires_on), mono: true },
    { label: "Description", value: data.description, mono: false },
    { label: "Fingerprint", value: data.fingerprint, mono: true, small: true },
    { label: "Key Type", value: data.ssh_key_type, mono: true },
  ];

  return (
    <section style={{
      border: "1px solid var(--fp-border-strong)",
      background: "var(--fp-surface)",
      boxShadow: "0 1px 2px rgba(27,58,92,.06)",
    }}>
      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        background: "var(--fp-surface-alt)",
        borderBottom: "1px solid var(--fp-border)",
        padding: "9px 14px",
      }}>
        <Key size={14} color="#1A73B5" strokeWidth={1.6} style={{ flex: "0 0 14px" }} />
        <span style={{
          fontSize: 13,
          fontWeight: 600,
          color: "var(--fp-ink)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}>
          {data.comment}
        </span>
        <div style={{ flex: 1 }} />
        <span style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 10,
          color: expiry.fg,
          background: expiry.bg,
          padding: "2px 6px",
          whiteSpace: "nowrap",
        }}>
          {expiry.label}
        </span>
      </div>

      {/* Detail grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "96px minmax(0, 1fr)",
        gap: "5px 10px",
        fontSize: 11.5,
        padding: "11px 14px 0",
      }}>
        {rows.map((row, i) => (
          <React.Fragment key={i}>
            <span style={{ color: "var(--fp-faint)" }}>{row.label}</span>
            <span style={{
              fontFamily: row.mono ? "'JetBrains Mono', monospace" : "inherit",
              fontSize: row.small ? 10.5 : undefined,
              color: row.small ? "var(--fp-muted)" : "var(--fp-ink-body)",
              wordBreak: row.small ? "break-all" : undefined,
            }}>
              {row.value}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 7, padding: "11px 14px 12px" }}>
        <a
          href={`data:text/json;charset=utf-8,${encodeURIComponent(
            generatePublicKey(data).replace(/^"(.*)"$/, '$1')
          )}`}
          download={`${data.comment}.pub`}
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
          <Key size={13} strokeWidth={1.5} />
          Download Public Key
        </a>
        {!disableKeyDelete && (
          <DeleteModal
            name={"Delete"}
            text={`Are you sure you want to delete the key ${data.comment}? This process cannot be undone.`}
            id={`delete-ssh-key-${data.uuid}`}
            onDelete={() => handleDelete(data.uuid, data.fabric_key_type)}
            btnStyle={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "transparent",
              border: "1px solid var(--fp-danger-tint-border)",
              color: "#D9534F",
              fontSize: 11,
              fontWeight: 600,
              padding: "5px 9px",
              cursor: "pointer",
            }}
          />
        )}
      </div>
    </section>
  );
};

export default KeyCard;
