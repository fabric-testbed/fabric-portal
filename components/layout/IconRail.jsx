"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Avatar from "react-avatar";
import {
  LayoutDashboard,
  Globe,
  FolderKanban,
  Package,
  Layers,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";

const railItems = [
  { name: "Dash", path: "/", icon: LayoutDashboard, exact: true },
  { name: "Resources", path: "/resources/overview", icon: Globe, match: "/resources" },
  { name: "Projects", path: "/experiments/projects", icon: FolderKanban },
  { name: "Artifacts", path: "/experiments/artifacts", icon: Package },
  { name: "Slices", path: "/experiments/slices", icon: Layers, authOnly: true },
  { name: "SSH Keys", path: "/experiments/ssh-keys", icon: KeyRound, authOnly: true },
  { name: "Tokens", path: "/experiments/tokens", icon: ShieldCheck, authOnly: true },
];

export default function IconRail() {
  const pathname = usePathname();
  const { userStatus, userName } = useAuth();
  const isActive = userStatus === "active";

  const isItemActive = (item) => {
    if (item.exact) return pathname === item.path;
    const match = item.match || item.path;
    if (pathname.startsWith(match)) return true;
    // Projects catches /experiments root and /experiments/public-* and /experiments/new-slice
    if (item.name === "Projects" && pathname.startsWith("/experiments") &&
        !pathname.startsWith("/experiments/slices") &&
        !pathname.startsWith("/experiments/artifacts") &&
        !pathname.startsWith("/experiments/tokens") &&
        !pathname.startsWith("/experiments/ssh-keys") &&
        !pathname.startsWith("/experiments/jupyter")) return true;
    return false;
  };

  const visibleItems = isActive
    ? railItems
    : railItems.filter((item) => !item.authOnly);

  return (
    <nav className="icon-rail">
      <div className="icon-rail-items">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item);
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`icon-rail-item ${active ? "icon-rail-item--active" : ""}`}
            >
              <Icon size={19} strokeWidth={1.5} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Profile pinned to bottom */}
      {isActive && (
        <Link href="/user" className={`icon-rail-item icon-rail-profile ${pathname.startsWith("/user") ? "icon-rail-item--active" : ""}`}>
          <Avatar
            name={userName || "User"}
            color="#2196C9"
            size="28"
            textMarginRatio={0.15}
            round
          />
          <span>Profile</span>
        </Link>
      )}
    </nav>
  );
}
