"use client";
import React from "react";
import TopBar from "./TopBar";
import IconRail from "./IconRail";
import AppFooter from "./AppFooter";

export default function AppShell({ children }) {
  return (
    <div className="app-shell">
      <TopBar />
      <div className="app-shell-body">
        <IconRail />
        <main className="app-shell-main">
          <div className="app-shell-content">
            {children}
          </div>
          <AppFooter />
        </main>
      </div>
    </div>
  );
}
