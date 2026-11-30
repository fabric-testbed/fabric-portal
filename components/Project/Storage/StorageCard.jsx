import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getPeopleById } from "../../../services/peopleService";
import { toast } from "react-toastify";
import { HardDrive } from "lucide-react";

const labelStyle = { fontSize: 11, fontWeight: 600, color: "var(--fp-faint)", textTransform: "uppercase", letterSpacing: ".04em" };
const valueStyle = { fontSize: 13, color: "var(--fp-ink-body)", marginTop: 1 };

function StorageCard({ data }) {
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const loadUserName = async () => {
      try {
        const { data: res } = await getPeopleById(data.requested_by_uuid);
        const user = res.results[0];
        setUserName(user.name);
      } catch (err) {
        toast.error("Failed to get the requester's name.");
      }
    };

    loadUserName();
  }, []);

  const parseSites = (sites) => sites.join(", ");

  return (
    <div style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "var(--fp-surface-alt)", borderBottom: "1px solid var(--fp-border)" }}>
        <HardDrive size={15} color="#1A73B5" />
        <span style={{ fontSize: 14, fontWeight: 700, color: "var(--fp-ink)" }}>{data.volume_name || "Unknown"}</span>
        <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 600, background: "rgba(26,115,181,0.1)", color: "var(--fp-blue)", padding: "2px 8px" }}>
          {data.volume_size_gb || 0} GB
        </span>
      </div>
      <div style={{ padding: "12px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 16px" }}>
        <div>
          <div style={labelStyle}>Site</div>
          <div style={valueStyle}>{data.site_list ? parseSites(data.site_list) : "Unknown"}</div>
        </div>
        <div>
          <div style={labelStyle}>Requested By</div>
          <div style={valueStyle}>
            {data.requested_by_uuid && userName ? (
              <Link href={`/user/public-profile/${data.requested_by_uuid}`} style={{ color: "var(--fp-blue)", textDecoration: "none" }}>
                {userName}
              </Link>
            ) : "Unknown"}
          </div>
        </div>
        <div>
          <div style={labelStyle}>Created</div>
          <div style={valueStyle}>{data.created_on || "Unknown"}</div>
        </div>
        <div>
          <div style={labelStyle}>Expires</div>
          <div style={valueStyle}>{data.expires_on || "Unknown"}</div>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <div style={labelStyle}>UUID</div>
          <div style={{ ...valueStyle, fontSize: 11, color: "var(--fp-muted)", wordBreak: "break-all" }}>{data.uuid || "Unknown"}</div>
        </div>
      </div>
    </div>
  );
}

export default StorageCard;
