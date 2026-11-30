"use client";
import React, { useEffect } from "react";
import { ToastContainer } from "react-toastify";
import CookieConsent from "react-cookie-consent";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import useSessionTimeout from "@/lib/hooks/useSessionTimeout";
import SessionTimeoutModal from "@/components/Modals/SessionTimeoutModal";

export default function AppContent({ children }) {
  const { userStatus, isLoading } = useAuth();
  const { showModal1, showModal2, startTimers } = useSessionTimeout();

  useEffect(() => {
    if (userStatus === "active" && !isLoading) {
      startTimers();
    }
  }, [userStatus, isLoading, startTimers]);

  return (
    <>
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
