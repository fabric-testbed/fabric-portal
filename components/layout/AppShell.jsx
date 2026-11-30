"use client";
import React, { useState, useEffect } from "react";
import TopBar from "./TopBar";
import IconRail from "./IconRail";
import AppFooter from "./AppFooter";
import Banner from "@/components/common/Banner";

export default function AppShell({ children }) {
  const [activeNotices, setActiveNotices] = useState([]);

  useEffect(() => {
    async function fetchNotices() {
      try {
        const res = await fetch("/api/announcements?announcement_type=maintenance&is_active=true&offset=0&limit=3");
        if (!res.ok) return;
        const data = await res.json();
        const now = new Date();
        setActiveNotices((data.results || []).filter(n => {
          const start = new Date(n.start_date?.substring(0, 19).replace(" ", "T"));
          const end = new Date(n.end_date?.substring(0, 19).replace(" ", "T"));
          return end > now && start < now;
        }));
      } catch {
        // Non-critical
      }
    }
    fetchNotices();
  }, []);

  return (
    <div className="app-shell">
      <TopBar />
      {activeNotices.map((notice) => (
        <Banner
          notice={notice}
          key={notice.uuid}
          onDismiss={() => setActiveNotices(prev => prev.filter(n => n.uuid !== notice.uuid))}
        />
      ))}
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
