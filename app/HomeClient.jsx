"use client";
import React from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import Dashboard from "@/components/Home/Dashboard";
import ReactModal from "@/components/common/ReactModal";
import { default as portalData } from "@/services/portalData.json";
import checkPortalType from "@/lib/permissions/checkPortalType";
function Home() {
  const { userStatus } = useAuth();

  return (
    <>
      {userStatus === "inactive" && (
        <div className="self-enroll-container">
          <ReactModal
            id={portalData.selfEnrollRequest.id}
            title={portalData.selfEnrollRequest.title}
            link={portalData.selfEnrollRequest.links[checkPortalType(window.location.href)]}
            content={portalData.selfEnrollRequest.content}
          />
        </div>
      )}
      <Dashboard />
    </>
  );
}

export default Home;
