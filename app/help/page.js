"use client";
import React from "react";
import { default as portalData } from "../../services/portalData.json";
import Link from "next/link";
import {
  Settings,
  User,
  Video,
  GraduationCap,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

const gettingStartedLinks = [
  { label: "Things to Know for First-Time Users", href: portalData.learnArticles.thingsToKnowForFirstTime },
  { label: "Quick Start Guide", href: portalData.learnArticles.guideToStartExperiment },
  { label: "Slice Builder User Guide", href: portalData.learnArticles.guideToSliceBuilder },
  { label: "Logging into FABRIC VMs", href: portalData.learnArticles.guideToLoginToFabricVMs },
];

export default function Help() {
  return (
    <div className="container-fluid" style={{ paddingTop: "1.5rem", paddingBottom: "2rem" }}>
      <h1 style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--fp-ink)", marginBottom: "1rem" }}>
        Getting Help
      </h1>

      {/* Getting started banner */}
      <div
        style={{
          background: "var(--fp-blue-tint-fill)",
          border: "1px solid var(--fp-blue-tint-border)",
          padding: "12px 16px",
          marginBottom: "1.25rem",
          fontSize: "0.82rem",
          lineHeight: 1.65,
          color: "var(--fp-ink-body)",
        }}
      >
        <span style={{ fontWeight: 600 }}>New to FABRIC?</span>{" "}
        Start with our{" "}
        <a href={portalData.learnArticles.gettingStarted} target="_blank" rel="noreferrer" style={{ fontWeight: 600, color: "var(--fp-blue)" }}>
          Getting Started
        </a>{" "}
        guide, then explore:
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", marginTop: 6 }}>
          {gettingStartedLinks.map((link, i) => (
            <a
              key={i}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              style={{ color: "var(--fp-blue)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 3 }}
            >
              <ArrowRight size={12} />
              {link.label}
            </a>
          ))}
        </div>
      </div>

      {/* Help cards */}
      <div className="row gy-3">
        <div className="col-sm-6">
          <div className="card contact-us-card">
            <div className="card-header d-flex justify-content-center">
              <h3 className="mb-0">
                <Settings size={30} />
              </h3>
            </div>
            <div className="card-body d-flex flex-column align-items-center">
              <h5>Experiment Issues</h5>
              <p>
                For technical assistance with your experiments, please search
                in our{" "}
                <a href={portalData.knowledgeBaseLink} target="_blank" rel="noopener noreferrer">
                  Knowledge Base
                </a>{" "}
                or the{" "}
                <a href={portalData.knowledgeBaseForumLink} target="_blank" rel="noopener noreferrer">
                  Forums
                </a>
                . If you are unable to fix the problem on your own, please post
                a question in the appropriate section of our{" "}
                <a href={portalData.knowledgeBaseForumLink} target="_blank" rel="noopener noreferrer">
                  Forums
                </a>
                .
              </p>
              <div className="d-flex flex-wrap gap-2 justify-content-center">
                <a
                  href={portalData.knowledgeBaseLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="help-btn"
                >
                  Knowledge Base <ExternalLink size={12} />
                </a>
                <a
                  href={portalData.knowledgeBaseForumLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="help-btn"
                >
                  Forums <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="col-sm-6">
          <div className="card contact-us-card">
            <div className="card-header d-flex justify-content-center">
              <h3 className="mb-0">
                <User size={30} />
              </h3>
            </div>
            <div className="card-body d-flex flex-column align-items-center">
              <h5>Account Issues</h5>
              <p>
                If you are having problems with enrolling or logging into your
                FABRIC account or logging into your experiment&apos;s resources via
                bastion hosts, please use our{" "}
                <a href={portalData.jiraLinks.accountIssue} target="_blank" rel="noopener noreferrer">
                  FABRIC Account Help Portal
                </a>{" "}
                or email us at <b>account-help@fabric-testbed.net</b>.
              </p>
              <Link href="/help/check-cookie" className="help-btn">
                Check Account Information <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="row my-3 gy-3">
        <div className="col-sm-6">
          <div className="card contact-us-card">
            <div className="card-header d-flex justify-content-center">
              <h3 className="mb-0">
                <Video size={30} />
              </h3>
            </div>
            <div className="card-body d-flex flex-column align-items-center">
              <h5>Office Hours</h5>
              <p>
                Haven&apos;t found an answer to your question on the Forums or
                Knowledge Base? Set up time with members of the FABRIC Team
                during their Office Hours.
              </p>
              <a
                href={portalData.officeHourBookingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="help-btn"
              >
                Book Office Hours <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
        <div className="col-sm-6">
          <div className="card contact-us-card">
            <div className="card-header d-flex justify-content-center">
              <h3 className="mb-0">
                <GraduationCap size={30} />
              </h3>
            </div>
            <div className="card-body d-flex flex-column align-items-center">
              <h5>Teaching Classes on FABRIC</h5>
              <p>
                To make sure you have a good experience teaching classes on
                FABRIC we ask that you share your plans with us. Also be sure to
                sign up to the{" "}
                <a href={portalData.educatorForumLink} target="_blank" rel="noopener noreferrer">
                  educator forum
                </a>{" "}
                as a place to ask questions and share your experiences.
              </p>
              <a
                href={portalData.jiraLinks.educationProjectRequest}
                target="_blank"
                rel="noopener noreferrer"
                className="help-btn"
              >
                Tell us about your class <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
