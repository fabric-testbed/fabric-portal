"use client";

import React, { useState, useEffect, useCallback } from "react";
import SpinnerWithText from "../../../components/common/SpinnerWithText";
import { getCookie } from "../../../services/cookieService";
import { useAuth } from "@/lib/auth/AuthContext";
import { toast } from "react-toastify";
import portalData from "../../../services/portalData.json";
import { getCookieConsentValue } from "react-cookie-consent";
import { LogIn, Copy, ExternalLink, Check } from "lucide-react";

const sectionHeaderStyle = {
  padding: "9px 14px",
  borderBottom: "1px solid var(--fp-border)",
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
};

const rowStyle = {
  display: "grid",
  gridTemplateColumns: "140px minmax(0, 1fr)",
  gap: 10,
  padding: "7px 14px",
  borderBottom: "1px solid var(--fp-border-soft)",
  alignItems: "center",
};

const labelStyle = { fontSize: 11, color: "var(--fp-faint)", fontWeight: 500 };
const valueStyle = { fontSize: 12, color: "var(--fp-ink-body)", fontFamily: "'JetBrains Mono', monospace", wordBreak: "break-all" };

function CheckCookies() {
  const { userStatus } = useAuth();
  const [cookie, setCookie] = useState({});
  const [showSpinner, setShowSpinner] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    async function fetchCookie() {
      setShowSpinner(true);
      try {
        const { data: res } = await getCookie();
        setCookie(res?.results?.[0] ?? {});
      } catch {
        toast.error("Failed to load cookie data. Please reload this page.");
      } finally {
        setShowSpinner(false);
      }
    }
    fetchCookie();
  }, []);

  const handleLogin = useCallback(() => {
    if (getCookieConsentValue("fabricPortalCookieConsent")) {
      if (typeof window !== "undefined") {
        window.location.replace("/login?url=" + encodeURIComponent(window.location.origin + "/"));
      }
    } else {
      toast("Please acknowledge our cookie policy first: click OK on the bottom banner before login.");
    }
  }, []);

  const copyCookie = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(cookie, null, 4));
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch {
      const textarea = document.getElementById("checkCookieContent");
      if (textarea) {
        textarea.select();
        document.execCommand("copy");
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 3000);
      }
    }
  }, [cookie]);

  const isUnauthorized = !userStatus || userStatus === "unauthorized";
  const isAuthorized = userStatus && userStatus !== "unauthorized";
  const hasCookie = cookie && cookie.cookie_name && cookie.cookie_name !== "COOKIE_NOT_FOUND";

  return (
    <div>
      <h1 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--fp-ink)", marginBottom: "1rem" }}>
        Check Cookie
      </h1>

      {showSpinner && <SpinnerWithText text="Loading account information..." />}

      {isUnauthorized && !showSpinner && (
        <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)" }}>
          <div style={sectionHeaderStyle}>Authentication required</div>
          <div style={{ padding: 24, textAlign: "center" }}>
            <p style={{ fontSize: 13, color: "var(--fp-muted)", marginBottom: 16 }}>
              Please log in first to authenticate and set the cookie content.
            </p>
            <button
              onClick={handleLogin}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: "#1A73B5", color: "#fff", border: "none",
                fontSize: 12, fontWeight: 600, padding: "7px 18px", cursor: "pointer",
              }}
            >
              <LogIn size={14} /> Log In
            </button>
          </div>
        </section>
      )}

      {isAuthorized && !showSpinner && cookie && (
        <>
          {/* Info banner */}
          <div style={{
            background: "var(--fp-blue-tint-fill)", border: "1px solid var(--fp-blue-tint-border)",
            padding: "10px 14px", marginBottom: 12,
            fontSize: 12, lineHeight: 1.6, color: "var(--fp-ink-body)",
          }}>
            Please copy and paste the cookie information below into the appropriate field in the{" "}
            <a href={portalData.jiraLinks.accountIssue} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, color: "var(--fp-blue)" }}>
              FABRIC Account Help Portal
            </a>.
            It will help us debug the account issues you may be having.
          </div>

          {/* Cookie details table */}
          <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
            <div style={sectionHeaderStyle}>Cookie details</div>
            <div style={rowStyle}>
              <span style={labelStyle}>Cookie Name</span>
              <span style={valueStyle}>{cookie.cookie_name}</span>
            </div>
            {hasCookie && cookie.cookie_attributes && (
              <>
                <div style={rowStyle}>
                  <span style={labelStyle}>User Name</span>
                  <span style={valueStyle}>{cookie.cookie_attributes.name}</span>
                </div>
                <div style={rowStyle}>
                  <span style={labelStyle}>Email</span>
                  <span style={valueStyle}>{cookie.cookie_attributes.email}</span>
                </div>
                <div style={rowStyle}>
                  <span style={labelStyle}>CILogon ID</span>
                  <span style={valueStyle}>{cookie.cookie_attributes.sub}</span>
                </div>
              </>
            )}
            {hasCookie && cookie.fabric_attributes && (
              <div style={rowStyle}>
                <span style={labelStyle}>UUID</span>
                <span style={valueStyle}>{cookie.fabric_attributes.uuid}</span>
              </div>
            )}
          </section>

          {/* Raw JSON */}
          <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
            <div style={{ ...sectionHeaderStyle, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span>Raw cookie data</span>
              {copySuccess ? (
                <span style={{ fontSize: 11, fontWeight: 500, color: "var(--fp-status-success-fg)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <Check size={12} /> Copied!
                </span>
              ) : (
                <button
                  onClick={copyCookie}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    background: "transparent", border: "1px solid var(--fp-blue-tint-border)", color: "var(--fp-blue)",
                    fontSize: 10.5, fontWeight: 500, padding: "2px 10px", cursor: "pointer",
                  }}
                >
                  <Copy size={11} /> Copy
                </button>
              )}
            </div>
            <textarea
              id="checkCookieContent"
              value={JSON.stringify(cookie, null, 4)}
              readOnly
              rows={10}
              style={{
                width: "100%", border: "none", outline: "none", resize: "vertical",
                fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "var(--fp-ink-body)",
                padding: "10px 14px", background: "var(--fp-surface-alt)",
              }}
            />
          </section>

          {/* Help portal link */}
          <div style={{ display: "flex", justifyContent: "center", padding: "8px 0" }}>
            <a
              href={portalData.jiraLinks.accountIssue}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: "#1A73B5", color: "#fff", border: "none",
                fontSize: 12, fontWeight: 600, padding: "7px 18px",
                textDecoration: "none",
              }}
            >
              FABRIC Account Help Portal <ExternalLink size={12} />
            </a>
          </div>
        </>
      )}
    </div>
  );
}

export default CheckCookies;
