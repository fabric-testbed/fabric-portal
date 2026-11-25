"use client";
import React from "react";
import Link from "next/link";
import { default as portalData } from "@/services/portalData.json";

export default function AppFooter() {
  return (
    <footer className="app-footer-v2">
      <div className="app-footer-v2-left">
        <img src="/imgs/nsf-seal.png" alt="NSF" width="18" height="18" />
        <span>
          Funded by NSF grants{" "}
          <a
            href="https://www.nsf.gov/awardsearch/showAward?AWD_ID=1935966"
            target="_blank"
            rel="noopener noreferrer"
          >
            CNS-1935966
          </a>
          , CNS-2029176, CNS-2029200, CNS-2029235, CNS-2029260, CNS-2029261, CNS-2330891
        </span>
      </div>
      <div className="app-footer-v2-right">
        <Link href="/useful-links/aup">Acceptable Use Policy</Link>
        <Link href="/useful-links/cookie-policy">Cookie Policy</Link>
        <a href="https://trustedci.org/" target="_blank" rel="noopener noreferrer">Trusted CI</a>
        <a href={portalData.learnArticles.portalReleaseNotes} target="_blank" rel="noopener noreferrer" className="font-mono">v{portalData.version}</a>
        <span>&copy; FABRIC {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
