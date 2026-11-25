"use client";
import React, { useState, useEffect } from "react";
import { ToastContainer } from "react-toastify";
import CookieConsent from "react-cookie-consent";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import useSessionTimeout from "@/lib/hooks/useSessionTimeout";
import Banner from "@/components/common/Banner";
import SessionTimeoutModal from "@/components/Modals/SessionTimeoutModal";

export default function AppContent({ children }) {
  const { userStatus, isLoading } = useAuth();
  const { showModal1, showModal2, startTimers } = useSessionTimeout();
  const [activeNotices, setActiveNotices] = useState([]);

  const checkNotExpired = (start, end) => {
    const startUTC = start?.substring(0, 19).replace(" ", "T");
    const stillStartUTC = new Date(startUTC);
    const endUTC = end?.substring(0, 19).replace(" ", "T");
    const stillEndUTC = new Date(endUTC);
    return stillEndUTC > new Date() && stillStartUTC < new Date();
  };

  useEffect(() => {
    async function fetchNotices() {
      try {
        const res = await fetch("/api/announcements?announcement_type=maintenance&is_active=true&offset=0&limit=3");
        if (!res.ok) return;
        const data = await res.json();
        setActiveNotices((data.results || []).filter(n => checkNotExpired(n.start_date, n.end_date)));
      } catch {
        // Non-critical — fail silently
      }
    }
    fetchNotices();
  }, []);

  useEffect(() => {
    if (userStatus === "active" && !isLoading) {
      startTimers();
    }
  }, [userStatus, isLoading, startTimers]);

  return (
    <>
      {activeNotices.map((notice, idx) => (
        <Banner notice={notice} key={`notice-banner-${idx}`} />
      ))}

      {showModal1 && <SessionTimeoutModal modalId={1} timeLeft={300000} />}
      {showModal2 && <SessionTimeoutModal modalId={2} timeLeft={60000} />}

      {children}

      <ToastContainer position="top-right" autoClose={10000} />
      <CookieConsent
        location="bottom"
        buttonText="OK"
        cookieName="fabricPortalCookieConsent"
      >
        <span className="text-lg">This Website Uses Cookies.</span>
        <div className="mt-1 text-sm">
          We require to use cookies to provide you access to FABRIC testbed resources and to personalize the content of this site.
          Please accept our Cookie Policy by clicking &quot;OK&quot;. For more details, visit the{" "}
          <Link className="text-primary-light" href="/useful-links/cookie-policy"><b>Cookie Policy Page</b></Link>.
        </div>
      </CookieConsent>
    </>
  );
}
