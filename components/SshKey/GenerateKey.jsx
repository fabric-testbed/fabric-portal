"use client";
import { useState } from "react";
import Joi from "joi";
import useForm from "@/lib/hooks/useForm";
import { setSessionItem } from "../../utils/sessionCookies";
import KeyModal from "./KeyModal";
import SpinnerWithText from "../common/SpinnerWithText";
import { generateKeyPairs } from "../../services/sshKeyService";
import { toast } from "react-toastify";
import { Upload } from "lucide-react";

const schema = {
  name: Joi.string().regex(/^\S+$/).required().min(5).max(100).label("Name"),
  description: Joi.string().required().min(5).max(255).label("Description"),
};

export default function GenerateKey({ type }) {
  const [generatedKey, setGeneratedKey] = useState({});
  const [showKeySpinner, setShowKeySpinner] = useState(false);

  const doSubmit = async (formData) => {
    setShowKeySpinner(true);
    try {
      setSessionItem("sshKeyType", type);
      const { data: res } = await generateKeyPairs(type, formData.name, formData.description, true);
      setGeneratedKey(res.results[0]);
      setShowKeySpinner(false);
    } catch (err) {
      setShowKeySpinner(false);
      toast.error("Failed to generate ssh key pairs.");
    }
  };

  const { data, errors, validate, handleChange, handleSubmit } = useForm(
    { name: "", description: "" },
    schema,
    doSubmit
  );

  const labelStyle = { display: "block", fontSize: 11, fontWeight: 600, color: "#5A6370", marginBottom: 5 };
  const inputStyle = { width: "100%", height: 30, border: "1px solid #E2E6EA", background: "#fff", fontSize: 12, color: "#2D3540", padding: "0 9px", outline: "none" };
  const textareaStyle = { width: "100%", border: "1px solid #E2E6EA", background: "#fff", fontSize: 12, color: "#2D3540", padding: "7px 9px", outline: "none", resize: "vertical" };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
        <Upload size={14} color="#1A73B5" strokeWidth={1.6} />
        <span style={{ fontSize: 12, fontWeight: 600, color: "#1B3A5C" }}>Generate key pair</span>
      </div>
      {showKeySpinner && <SpinnerWithText text={"Generating Keys..."} />}
      <KeyModal data={generatedKey} name={data.name} />
      {!showKeySpinner && (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <label style={{ display: "block" }}>
            <span style={labelStyle}>Name</span>
            <input
              type="text"
              name="name"
              value={data.name}
              onChange={handleChange}
              placeholder="e.g. laptop-2026"
              style={inputStyle}
            />
            {errors.name && <div style={{ fontSize: 11, color: "#D9534F", marginTop: 3 }}>{errors.name}</div>}
          </label>
          <label style={{ display: "block" }}>
            <span style={labelStyle}>Description</span>
            <textarea
              name="description"
              value={data.description}
              onChange={handleChange}
              placeholder="What this key is for"
              rows={2}
              style={textareaStyle}
            />
            {errors.description && <div style={{ fontSize: 11, color: "#D9534F", marginTop: 3 }}>{errors.description}</div>}
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              disabled={validate()}
              type="submit"
              style={{
                background: validate() ? "#E2E6EA" : "#1A73B5",
                color: validate() ? "#9BA3AE" : "#fff",
                border: 0,
                fontSize: 12,
                fontWeight: 600,
                padding: "7px 16px",
                cursor: validate() ? "not-allowed" : "pointer",
              }}
            >
              Generate
            </button>
            <span style={{ fontSize: 11, color: "#9BA3AE" }}>The private key is downloaded once and never stored.</span>
          </div>
        </form>
      )}
    </div>
  );
}
