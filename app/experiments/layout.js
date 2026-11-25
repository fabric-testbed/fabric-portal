"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import SpinnerWithText from "@/components/common/SpinnerWithText";

export default function ExperimentsLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { userStatus, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (userStatus === "unauthorized" || userStatus === "inactive") {
      const isProtectedSubPath =
        pathname.startsWith("/experiments/slices") ||
        pathname.startsWith("/experiments/tokens") ||
        pathname.startsWith("/experiments/ssh-keys");
      if (isProtectedSubPath) {
        router.push("/login-required");
      }
    }
  }, [userStatus, isLoading, pathname, router]);

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "50vh" }}>
        <SpinnerWithText text="Loading..." />
      </div>
    );
  }

  return <>{children}</>;
}
