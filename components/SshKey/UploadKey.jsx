"use client";
import { useState } from "react";
import Joi from "joi";
import useForm from "@/lib/hooks/useForm";
import { uploadPublicKey } from "../../services/sshKeyService";
import { setSessionItem } from "../../utils/sessionCookies";
import { default as portalData } from "../../services/portalData.json";
import { toast } from "react-toastify";
import { Upload, Loader2 } from "lucide-react";

const schema = {
  publickey: Joi.string().required().label("Public Key"),
  description: Joi.string().required().min(5).max(255).label("Description"),
};

export default function UploadKey({ type }) {
  const [isLoading, setIsLoading] = useState(false);

  const doSubmit = async (formData) => {
    setIsLoading(true);
    try {
      setSessionItem("sshKeyType", type);
      await uploadPublicKey(type, formData.publickey, formData.description);
      toast.success("Successfully uploaded.");
      window.location.reload();
    } catch (err) {
      toast.error("Failed to upload public key");
      setIsLoading(false);
    }
  };

  const { data, errors, validate, handleChange, handleSubmit } = useForm(
    { publickey: "", description: "" },
    schema,
    doSubmit
  );

  const labelStyle = { display: "block", fontSize: 11, fontWeight: 600, color: "#5A6370", marginBottom: 5 };
  const textareaStyle = { width: "100%", border: "1px solid #E2E6EA", background: "#fff", fontSize: 12, color: "#2D3540", padding: "7px 9px", outline: "none", resize: "vertical" };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
        <Upload size={14} color="#1A73B5" strokeWidth={1.6} />
        <span style={{ fontSize: 12, fontWeight: 600, color: "#1B3A5C" }}>Upload public key</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Info banner */}
        <div style={{
          border: "1px solid #CFE4F5",
          background: "#EAF4FB",
          padding: "8px 11px",
          fontSize: 11.5,
          color: "#1B3A5C",
          lineHeight: 1.5,
        }}>
          Please follow{" "}
          <a href={portalData.learnArticles.guideToGenerateFabricCompliantKey} target="_blank" rel="noreferrer">
            this guide
          </a>{" "}
          to generate FABRIC-compliant keys. We accept keys in OpenSSH key format.
        </div>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <label style={{ display: "block" }}>
            <span style={labelStyle}>Public Key</span>
            <textarea
              name="publickey"
              value={data.publickey}
              onChange={handleChange}
              placeholder="Paste your OpenSSH public key here"
              rows={3}
              style={{ ...textareaStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}
            />
            {errors.publickey && <div style={{ fontSize: 11, color: "#D9534F", marginTop: 3 }}>{errors.publickey}</div>}
          </label>
          <label style={{ display: "block" }}>
            <span style={labelStyle}>Description</span>
            <textarea
              name="description"
              value={data.description}
              onChange={handleChange}
              placeholder="Where the corresponding private key is stored"
              rows={2}
              style={textareaStyle}
            />
            {errors.description && <div style={{ fontSize: 11, color: "#D9534F", marginTop: 3 }}>{errors.description}</div>}
          </label>
          <div>
            <button
              disabled={validate() || isLoading}
              type="submit"
              style={{
                background: (validate() || isLoading) ? "#E2E6EA" : "#1A73B5",
                color: (validate() || isLoading) ? "#9BA3AE" : "#fff",
                border: 0,
                fontSize: 12,
                fontWeight: 600,
                padding: "7px 16px",
                cursor: (validate() || isLoading) ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {isLoading && <Loader2 size={14} className="spin-icon" />}
              {isLoading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
