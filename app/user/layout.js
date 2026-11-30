"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import SpinnerFullPage from "@/components/common/SpinnerFullPage";
import SpinnerWithText from "@/components/common/SpinnerWithText";
import { UserPageProvider, useUserPage } from "./UserContext";
import { useAuth } from "@/lib/auth/AuthContext";
import LoginRequired from "@/app/login-required/page";
import checkGlobalRoles from "@/lib/permissions/checkGlobalRoles";

const navItems = [
  { name: "Profile", path: "/user/profile" },
  { name: "Roles & Projects", path: "/user/roles" },
  { name: "SSH Keys", path: "/user/ssh-keys" },
  { name: "Slices", path: "/user/slices" },
  { name: "Artifacts", path: "/user/artifacts" },
  { name: "Publications", path: "/user/publications" },
];

function UserHeader({ user }) {
  const initials = (user.name || "")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const globalRoles = checkGlobalRoles(user);
  const roleBadges = [];
  if (globalRoles.isFacilityOperator) roleBadges.push("facility-operators");
  if (globalRoles.isProjectAdmin) roleBadges.push("project-admins");
  if (globalRoles.isActiveUser) roleBadges.push("fabric-active-users");
  if (globalRoles.isJupterhubUser) roleBadges.push("jupyterhub");

  const subtitle = [user.profile?.job, user.profile?.pronouns].filter(Boolean).join(" · ");
  const meta = [user.email, user.fabric_id, user.affiliation].filter(Boolean).join(" · ");

  return (
    <div style={{
      display: "flex",
      flexWrap: "wrap",
      gap: 12,
      alignItems: "stretch",
      marginBottom: 12,
    }}>
      <div style={{
        flex: "1 1 380px",
        display: "flex",
        gap: 14,
        alignItems: "center",
        border: "1px solid var(--fp-border)",
        background: "var(--fp-surface)",
        padding: "13px 14px",
      }}>
        <span style={{
          width: 48,
          height: 48,
          background: "var(--fp-blue-tint-fill)",
          color: "var(--fp-blue)",
          fontSize: 16,
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: "0 0 48px",
        }}>
          {initials}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 9 }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: "var(--fp-ink)" }}>{user.name}</span>
            {subtitle && (
              <span style={{ fontSize: 11.5, color: "var(--fp-muted)" }}>{subtitle}</span>
            )}
          </div>
          {meta && (
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: "var(--fp-faint)",
              marginTop: 3,
            }}>
              {meta}
            </div>
          )}
          {roleBadges.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
              {roleBadges.map((r) => (
                <span key={r} style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 10,
                  color: "var(--fp-blue)",
                  background: "var(--fp-blue-tint-fill)",
                  border: "1px solid var(--fp-blue-tint-border)",
                  padding: "2px 6px",
                  whiteSpace: "nowrap",
                }}>
                  {r}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UserTabs({ pathname, onNavigate }) {
  return (
    <div style={{
      display: "flex",
      flexWrap: "wrap",
      gap: 2,
      borderBottom: "1px solid var(--fp-border)",
      marginBottom: 12,
    }}>
      {navItems.map((item) => {
        const isActive = pathname === item.path || pathname.startsWith(item.path + "/");
        return (
          <button
            key={item.path}
            onClick={() => onNavigate(item.path)}
            style={{
              background: isActive ? "var(--fp-surface)" : "transparent",
              border: isActive ? "1px solid var(--fp-border)" : "1px solid transparent",
              borderBottom: isActive ? "1px solid var(--fp-surface)" : "1px solid transparent",
              marginBottom: -1,
              padding: "8px 14px",
              fontSize: 12,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? "var(--fp-ink)" : "var(--fp-muted)",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {item.name}
          </button>
        );
      })}
    </div>
  );
}

function UserPageLayout({ children }) {
  const { user, showFullPageSpinner } = useUserPage();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div style={{ padding: "14px 18px 26px" }}>
      <SpinnerFullPage text="Refreshing user roles..." showSpinner={showFullPageSpinner} />
      {user.name && <UserHeader user={user} />}
      <UserTabs pathname={pathname} onNavigate={(path) => router.push(path)} />
      {children}
    </div>
  );
}

function UserLayoutInner({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { userStatus, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (userStatus === "unauthorized" || userStatus === "inactive") {
      if (!pathname.startsWith("/user/public-profile")) {
        router.push("/login-required");
      }
    }
  }, [userStatus, isLoading, pathname, router]);

  // Public profile pages don't use the authenticated sidebar layout
  if (pathname.startsWith("/user/public-profile")) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "50vh" }}>
        <SpinnerWithText text="Loading..." />
      </div>
    );
  }

  if (userStatus !== "active") {
    return <LoginRequired />;
  }

  return (
    <UserPageProvider>
      <UserPageLayout>
        {children}
      </UserPageLayout>
    </UserPageProvider>
  );
}

export default function UserLayout({ children }) {
  return <UserLayoutInner>{children}</UserLayoutInner>;
}
