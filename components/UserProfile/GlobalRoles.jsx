import React from "react";
import checkGlobalRoles from "@/lib/permissions/checkGlobalRoles";

const roleItems = [
  { key: "isProjectAdmin", label: "Project Administrator" },
  { key: "isFacilityOperator", label: "Facility Operator" },
  { key: "isActiveUser", label: "Active User" },
  { key: "isJupterhubUser", label: "Jupyterhub" },
];

function GlobalRoles({ user }) {
  const globalRoles = checkGlobalRoles(user);

  return (
    <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
      <div style={{
        padding: "9px 14px",
        borderBottom: "1px solid var(--fp-border)",
        fontSize: 11.5,
        fontWeight: 600,
        letterSpacing: ".07em",
        textTransform: "uppercase",
        color: "var(--fp-ink)",
      }}>
        Global roles
      </div>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        gap: "1px",
      }}>
        {roleItems.map((role) => {
          const granted = globalRoles[role.key];
          const fg = granted ? "var(--fp-status-success-fg)" : "var(--fp-status-error-fg)";
          const bg = granted ? "var(--fp-status-success-bg)" : "var(--fp-danger-tint-fill)";
          const iconPath = granted ? "m5 13 4.5 4.5L19 7" : "M18 6 6 18M6 6l12 12";
          return (
            <div
              key={role.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "10px 13px",
                boxShadow: "1px 0 0 var(--fp-border), 0 1px 0 var(--fp-border-soft)",
              }}
            >
              <span style={{
                width: 18,
                height: 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: bg,
                flex: "0 0 18px",
              }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ stroke: fg }} strokeWidth="2.4">
                  <path d={iconPath} />
                </svg>
              </span>
              <span style={{ flex: 1, fontSize: 12, color: "var(--fp-ink-body)" }}>{role.label}</span>
              <span style={{
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: ".06em",
                textTransform: "uppercase",
                color: fg,
              }}>
                {granted ? "GRANTED" : "NOT GRANTED"}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default GlobalRoles;
