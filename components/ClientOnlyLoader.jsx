"use client";

import dynamic from "next/dynamic";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ThemeProvider } from "@/lib/theme/ThemeContext";
import AppShell from "./layout/AppShell";

const AppContent = dynamic(
  () => import("./AppContent"),
  { ssr: false, loading: () => <div style={{ minHeight: "100vh" }} /> }
);

const Chatbot = dynamic(() => import("./common/Chatbot"), { ssr: false });

export default function ClientOnlyLoader({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell>
          <AppContent>{children}</AppContent>
        </AppShell>
        <Chatbot />
      </AuthProvider>
    </ThemeProvider>
  );
}
