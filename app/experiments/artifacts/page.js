"use client";

import { useAuth } from "@/lib/auth/AuthContext";
import ArtifactManager from "@/components/Experiment/ArtifactManager";
import ArtifactListPage from "@/components/Artifacts/ArtifactListPage";

export default function ArtifactsPage() {
  const { userStatus } = useAuth();

  if (userStatus === "active") {
    return <ArtifactManager />;
  }

  return (
    <div style={{ padding: "14px 18px 26px" }}>
      <ArtifactListPage parent="PublicExperiments" />
    </div>
  );
}
