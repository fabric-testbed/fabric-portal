"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Avatar from "react-avatar";
import { toast } from "react-toastify";
import { Search, ChevronDown, ExternalLink, LogIn, Sparkles, Menu, X } from "lucide-react";
import { getCookieConsentValue } from "react-cookie-consent";
import { useAuth } from "@/lib/auth/AuthContext";
import { clearSession } from "@/utils/sessionCookies";
import checkPortalType from "@/lib/permissions/checkPortalType";
import { default as portalData } from "@/services/portalData.json";
import ThemeToggle from "./ThemeToggle";

const monitoringTools = [
  { name: "Public Metrics", href: "https://public-metrics.fabric-testbed.net/", desc: "Basic metrics concerning FABRIC network, available to anyone with anonymous access." },
  { name: "Infrastructure Metrics", href: "https://infrastructure-metrics.fabric-testbed.net/", desc: "Enhanced metrics on FABRIC site usage and availability, available to any FABRIC user." },
  { name: "Optical Data", href: "https://dashboard.stardust.es.net/dashboards/f/fdhq1z6q5smwwb/?orgId=2", desc: "ESnet public Grafana dashboards of targeted data sets from ESnet's Stardust system." },
  { name: "FABRIC Latency Monitor", href: "https://public-metrics.fabric-testbed.net/latency/", desc: "View graphs of one-way latency measurements between FABRIC racks using OWL service." },
];

function getTopLinks(globalRoles) {
  const jupyterLink = (globalRoles?.isActiveUser && !globalRoles?.isJupterhubUser)
    ? { name: "JupyterHub", path: "/experiments/jupyter-no-access" }
    : { name: "JupyterHub", href: typeof window !== "undefined" ? portalData.jupyterHubLinks[checkPortalType(window.location.href)] : "https://jupyter.fabric-testbed.net/", external: true };

  return [
    jupyterLink,
    { name: "Services", href: portalData.fabricServiceMarketplaceLink, external: true },
    { name: "Knowledge Base", href: portalData.knowledgeBaseLink, external: true },
    { name: "Contact Us", path: "/help" },
  ];
}

const aboutLinks = [
  { name: "Overview", href: "https://www.whatisfabric.net/about" },
  { name: "Leadership", href: "https://www.whatisfabric.net/about/leadership" },
];

const communityLinks = [
  { name: "KNIT", href: portalData.KNITWebsiteLink },
  { name: "Events & Workshops", href: portalData.eventsAndWorkshopsLink },
  { name: "News & Blogs", href: portalData.newsAndBlogsLink },
  { name: "Newsletter Signup", href: portalData.newsletterSignupLink },
  { name: "Funding Opportunities", href: portalData.fundingOpportunitiesLink },
  { name: "Testbeds and Facilities", href: portalData.testbedsAndFacilitiesLink },
  { name: "Cite FABRIC", href: portalData.citeFabricLink },
  { name: "Publications", href: portalData.fabricUserPublicationsLink },
  { name: "REU Site", href: portalData.ReuSiteWebsiteLink },
];

export default function TopBar() {
  const router = useRouter();
  const { userStatus, userName, userEmail, globalRoles, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [monOpen, setMonOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const monRef = useRef(null);
  const aboutRef = useRef(null);
  const communityRef = useRef(null);
  const accountRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (monRef.current && !monRef.current.contains(e.target)) setMonOpen(false);
      if (aboutRef.current && !aboutRef.current.contains(e.target)) setAboutOpen(false);
      if (communityRef.current && !communityRef.current.contains(e.target)) setCommunityOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e) => {
    if (e.key === "Enter" || e.type === "click") {
      e.preventDefault();
      const q = searchQuery.trim();
      if (q) router.push(`/search-results?query=${encodeURIComponent(q)}`);
    }
  };

  const handleLogin = () => {
    if (getCookieConsentValue("fabricPortalCookieConsent")) {
      clearSession();
      window.location.href = "/login?url=" + encodeURIComponent(window.location.origin + "/");
    } else {
      toast("Please acknowledge our cookie policy first: click OK on the bottom banner before login.");
    }
  };

  const handleLogout = () => {
    logout();
    window.location.replace("/logout?url=" + encodeURIComponent(window.location.origin));
  };

  const getLogoSrc = () => {
    const portal = typeof window !== "undefined" && checkPortalType(window.location.href);
    if (portal === "alpha" || portal === "beta") return "/imgs/logos/fabric-logo-light-horizontal.png";
    return "/imgs/logos/fabric-logo-light-horizontal.png";
  };

  const isActive = userStatus === "active";
  const topLinks = getTopLinks(globalRoles);

  const toggleMobileSection = (name) => {
    setMobileSection(mobileSection === name ? null : name);
  };

  return (
    <>
    <header className="topbar">
      {/* Logo */}
      <Link href="/" className="topbar-logo">
        <img src={getLogoSrc()} alt="FABRIC" height="24" />
        <span className="topbar-badge">PORTAL</span>
      </Link>

      {/* Desktop nav items */}
      <div className="topbar-nav">
        {/* Monitoring dropdown */}
        <div className="topbar-dropdown" ref={monRef}>
          <button className="topbar-link topbar-link--dropdown" onClick={() => setMonOpen(!monOpen)}>
            Monitoring <ChevronDown size={12} />
          </button>
          {monOpen && (
            <div className="topbar-panel topbar-panel--monitoring">
              {monitoringTools.map((tool) => (
                <a key={tool.name} href={tool.href} target="_blank" rel="noopener noreferrer" className="topbar-panel-row">
                  <span className="topbar-panel-name">{tool.name} <ExternalLink size={11} className="topbar-panel-ext" /></span>
                  <span className="topbar-panel-desc">{tool.desc}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* LoomAI */}
        <a href="https://loomai.fabric-testbed.net/hub/login" target="_blank" rel="noopener noreferrer" className="topbar-loomai">
          <Sparkles size={13} /> LoomAI
          <span className="topbar-loomai-chip">Try it</span>
        </a>

        {/* Top links */}
        {topLinks.map((link) =>
          link.external ? (
            <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" className="topbar-link">
              {link.name}
            </a>
          ) : (
            <Link key={link.name} href={link.path} className="topbar-link">
              {link.name}
            </Link>
          )
        )}

        {/* About dropdown */}
        <div className="topbar-dropdown" ref={aboutRef}>
          <button className="topbar-link topbar-link--dropdown" onClick={() => setAboutOpen(!aboutOpen)}>
            About <ChevronDown size={12} />
          </button>
          {aboutOpen && (
            <div className="topbar-panel">
              {aboutLinks.map((link) => (
                <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" className="topbar-panel-row">
                  <span className="topbar-panel-name">{link.name} <ExternalLink size={11} className="topbar-panel-ext" /></span>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Community dropdown */}
        <div className="topbar-dropdown" ref={communityRef}>
          <button className="topbar-link topbar-link--dropdown" onClick={() => setCommunityOpen(!communityOpen)}>
            Community <ChevronDown size={12} />
          </button>
          {communityOpen && (
            <div className="topbar-panel">
              {communityLinks.map((link) => (
                <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" className="topbar-panel-row">
                  <span className="topbar-panel-name">{link.name} <ExternalLink size={11} className="topbar-panel-ext" /></span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Spacer */}
      <div className="topbar-spacer" />

      {/* Search */}
      {isActive && (
        <div className="topbar-search">
          <Search size={14} className="topbar-search-icon" />
          <input
            type="text"
            placeholder="Search people / projects…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>
      )}

      <ThemeToggle />

      {/* Account */}
      {isActive ? (
        <div className="topbar-dropdown" ref={accountRef}>
          <button className="topbar-account" onClick={() => setAccountOpen(!accountOpen)}>
            <Avatar
              name={userName || "User"}
              color="#2196C9"
              size="28"
              textMarginRatio={0.15}
              round
              style={{ fontSize: "11px" }}
            />
            <span className="topbar-account-name">{userName?.split(" ")[0]}</span>
          </button>
          {accountOpen && (
            <div className="topbar-panel topbar-panel--account">
              <div className="topbar-panel-user">
                <Avatar name={userName || "User"} color="#2196C9" size="36" textMarginRatio={0.15} round />
                <div>
                  <div className="topbar-panel-username">{userName}</div>
                  <div className="topbar-panel-email">{userEmail}</div>
                </div>
              </div>
              <Link href="/user" className="topbar-panel-row" onClick={() => setAccountOpen(false)}>
                <span className="topbar-panel-name">User Profile</span>
              </Link>
              <button className="topbar-panel-row topbar-panel-row--danger" onClick={handleLogout}>
                Log out
              </button>
            </div>
          )}
        </div>
      ) : (
        <button className="topbar-login" onClick={handleLogin}>
          <LogIn size={14} /> Log in
        </button>
      )}

      {/* Hamburger button (mobile) */}
      <button className="topbar-hamburger" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>

    {/* Mobile drawer */}
    {mobileOpen && (
      <div className="topbar-mobile">
        {/* Search */}
        {isActive && (
          <div className="topbar-mobile-search">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search people / projects…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => { handleSearch(e); if (e.key === "Enter") setMobileOpen(false); }}
            />
          </div>
        )}

        {/* Monitoring */}
        <button className="topbar-mobile-section" onClick={() => toggleMobileSection("monitoring")}>
          Monitoring <ChevronDown size={12} style={{ transform: mobileSection === "monitoring" ? "rotate(180deg)" : "none" }} />
        </button>
        {mobileSection === "monitoring" && (
          <div className="topbar-mobile-sub">
            {monitoringTools.map((tool) => (
              <a key={tool.name} href={tool.href} target="_blank" rel="noopener noreferrer" className="topbar-mobile-link">
                {tool.name} <ExternalLink size={11} />
              </a>
            ))}
          </div>
        )}

        {/* LoomAI */}
        <a href="https://loomai.fabric-testbed.net/hub/login" target="_blank" rel="noopener noreferrer" className="topbar-mobile-link topbar-mobile-link--loomai">
          <Sparkles size={13} /> LoomAI
        </a>

        {/* Top links */}
        {topLinks.map((link) =>
          link.external ? (
            <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" className="topbar-mobile-link">
              {link.name} <ExternalLink size={11} />
            </a>
          ) : (
            <Link key={link.name} href={link.path} className="topbar-mobile-link" onClick={() => setMobileOpen(false)}>
              {link.name}
            </Link>
          )
        )}

        {/* About */}
        <button className="topbar-mobile-section" onClick={() => toggleMobileSection("about")}>
          About <ChevronDown size={12} style={{ transform: mobileSection === "about" ? "rotate(180deg)" : "none" }} />
        </button>
        {mobileSection === "about" && (
          <div className="topbar-mobile-sub">
            {aboutLinks.map((link) => (
              <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" className="topbar-mobile-link">
                {link.name} <ExternalLink size={11} />
              </a>
            ))}
          </div>
        )}

        {/* Community */}
        <button className="topbar-mobile-section" onClick={() => toggleMobileSection("community")}>
          Community <ChevronDown size={12} style={{ transform: mobileSection === "community" ? "rotate(180deg)" : "none" }} />
        </button>
        {mobileSection === "community" && (
          <div className="topbar-mobile-sub">
            {communityLinks.map((link) => (
              <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" className="topbar-mobile-link">
                {link.name} <ExternalLink size={11} />
              </a>
            ))}
          </div>
        )}

        <div className="topbar-mobile-divider" />
        <ThemeToggle className="topbar-mobile-link" showLabel />

        {/* Account */}
        {isActive ? (
          <>
            <div className="topbar-mobile-divider" />
            <Link href="/user" className="topbar-mobile-link" onClick={() => setMobileOpen(false)}>
              User Profile
            </Link>
            <button className="topbar-mobile-link topbar-mobile-link--danger" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <div className="topbar-mobile-divider" />
            <button className="topbar-mobile-link" onClick={() => { handleLogin(); setMobileOpen(false); }}>
              <LogIn size={14} /> Log in
            </button>
          </>
        )}
      </div>
    )}
    </>
  );
}
