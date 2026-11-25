import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "50vh", gap: 8 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1B3A5C", margin: 0 }}>Page Not Found</h2>
      <p style={{ fontSize: 13, color: "#9BA3AE", margin: 0 }}>The page you are looking for does not exist.</p>
      <Link
        href="/"
        style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          marginTop: 12, border: "1px solid #1A73B5", color: "#1A73B5", background: "#fff",
          fontSize: 12, fontWeight: 600, padding: "0 10px", height: 30,
          textDecoration: "none",
        }}
      >
        <ArrowLeft size={14} /> Go Home
      </Link>
    </div>
  );
}
