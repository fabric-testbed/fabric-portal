"use client";

import { useAuth } from "@/lib/auth/AuthContext";
import Projects from "@/components/Experiment/Projects";
import PublicProjectsList from "@/components/Project/Public/ProjectListPage";
import SpinnerWithText from "@/components/common/SpinnerWithText";

export default function ProjectsPage() {
  const { userStatus, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "30vh" }}>
        <SpinnerWithText text="Loading..." />
      </div>
    );
  }

  if (userStatus === "active") {
    return (
      <div style={{ padding: "14px 18px 26px" }}>
        <Projects parent="Experiments" />
      </div>
    );
  }

  return (
    <div style={{ padding: "14px 18px 26px" }}>
      <PublicProjectsList />
    </div>
  );
}
