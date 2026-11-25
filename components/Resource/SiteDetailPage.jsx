import React, { useState, useEffect } from "react";
import SiteDetailTable from "./SiteDetailTable.jsx";
import { sitesNameMapping } from "../../assets/data/sites";
import utcToLocalTimeParser from "../../utils/utcToLocalTimeParser.js";
import Link from "next/link";
import { getResources } from "../../services/resourceService.js";
import { toast } from "react-toastify";
import sitesParser from "../../services/parser/sitesParser";
import siteParserLevel2 from "../../services/parser/siteLevel2Parser";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import CalendarDateTime from "../common/CalendarDateTime.jsx";
import SpinnerWithText from "../common/SpinnerWithText";
import moment from "moment";
import { ArrowLeft, ChevronDown, Check } from "lucide-react";

const STATUS_MAP = {
  Active:    { label: "Active",              dotColor: "#2E9E5B" },
  Maint:     { label: "Down",               dotColor: "#D9534F" },
  PreMaint:  { label: "Pre-Maintenance",    dotColor: "#F5C518" },
  PartMaint: { label: "Partial Maintenance", dotColor: "#F5C518" },
};

export default function SiteDetailPage() {
  const params = useParams();
  const { userStatus } = useAuth();

  const [data, setData] = useState({ status: { state: "Active" } });
  const [hosts, setHosts] = useState([]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [openHosts, setOpenHosts] = useState({});

  const siteName = params.id;

  useEffect(() => {
    const load = async () => {
      try {
        const { data: res1 } = await getResources(1, null, null, "sites");
        const { data: res2 } = await getResources(2, null, null, "hosts");
        const parsedObj1 = sitesParser(res1.data[0], sitesNameMapping.acronymToShortName);
        const parsedObj2 = siteParserLevel2(res2.data[0], siteName, sitesNameMapping.acronymToShortName);
        setHosts(parsedObj2.hosts.filter(h => h.Site === siteName));
        setData(parsedObj1.parsedSites.filter(s => s.name === siteName)[0]);
        // Auto-expand first host
        const firstHost = parsedObj2.hosts.find(h => h.Site === siteName);
        if (firstHost) setOpenHosts({ 0: true });
      } catch {
        toast.error("Failed to load resource information. Please reload this page.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const formatTime = (value) => {
    const t = moment(value).format();
    const date = t.substring(0, 10);
    const time = t.substring(11, 19);
    const offset = t.substring(19).replace(":", "");
    return [date, time, offset].join(" ");
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const { data: res1 } = await getResources(1, startTime, endTime, "sites");
      const { data: res2 } = await getResources(2, startTime, endTime, "hosts");
      const parsedObj1 = sitesParser(res1.data[0], sitesNameMapping.acronymToShortName);
      const parsedObj2 = siteParserLevel2(res2.data[0], siteName, sitesNameMapping.acronymToShortName);
      setHosts(parsedObj2.hosts.filter(h => h.Site === siteName));
      setData(parsedObj1.parsedSites.filter(s => s.name === siteName)[0]);
      toast.success("Resources have been loaded successfully.");
    } catch {
      toast.error("The resources cannot be loaded at the moment. Please try again later.");
    } finally {
      setRefreshing(false);
    }
  };

  const toggleHost = (i) => {
    setOpenHosts(prev => ({ ...prev, [i]: !prev[i] }));
  };

  const getHostStatus = (host) => {
    if (data.workers) {
      for (const worker of data.workers) {
        if (host.Name === Object.keys(worker)[0]) {
          return Object.values(worker)[0].state;
        }
      }
    }
    return host.state || "Active";
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "50vh" }}>
        <SpinnerWithText text="Loading resources..." />
      </div>
    );
  }

  if (!data || !data.status) return null;

  const st = STATUS_MAP[data.status.state] || STATUS_MAP.Active;

  return (
    <div className="sd-page">
      {/* Breadcrumb */}
      <div className="sd-breadcrumb">
        <Link href="/resources/overview">Testbed resources</Link>
        <span>/</span>
        <span className="font-mono">{data.name}</span>
      </div>

      {/* Header */}
      <div className="sd-header">
        <h1>Site - {data.name}</h1>
        <div style={{ flex: 1 }} />
        <Link href="/resources/overview" className="sd-back-btn">
          <ArrowLeft size={14} />Back to Resources Overview
        </Link>
      </div>

      {/* Basic Information */}
      <h2 className="sd-section-title">Basic Information</h2>
      <section className="sd-basic-table">
        <div className="sd-basic-row">
          <span>Name</span>
          <span>{sitesNameMapping.acronymToShortName[data.name] || data.name}</span>
        </div>
        <div className="sd-basic-row">
          <span>Acronym</span>
          <span className="font-mono">{data.name}</span>
        </div>
        <div className="sd-basic-row">
          <span>Status</span>
          <span>
            <span className="sd-status-inline">
              <span className="sd-status-dot" style={{ background: st.dotColor }} />
              {st.label}
            </span>
          </span>
        </div>
        {data.status.state === "Maint" && data.status.expected_end && (
          <div className="sd-basic-row">
            <span>Expected End Time</span>
            <span className="font-mono">{utcToLocalTimeParser(data.status.expected_end)}</span>
          </div>
        )}
        {data.status.state === "PreMaint" && data.status.deadline && (
          <div className="sd-basic-row">
            <span>Deadline</span>
            <span className="font-mono">{data.status.deadline}</span>
          </div>
        )}
        {data.ptp !== undefined && (
          <div className="sd-basic-row">
            <span>PTP Support</span>
            <span>{data.ptp ? <Check size={15} color="#2E9E5B" /> : "—"}</span>
          </div>
        )}
      </section>

      {/* Workers in Maintenance */}
      {data.workers && data.workers.length > 0 && (
        <>
          <h2 className="sd-section-title">Workers in Maintenance</h2>
          <section className="sd-basic-table" style={{ marginBottom: 20 }}>
            <div className="sd-basic-row sd-basic-row-header">
              <span>Worker Name</span>
              <span style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr" }}>
                <span>Status</span>
                <span>Deadline</span>
                <span>Expected End</span>
              </span>
            </div>
            {data.workers.map((worker, i) => {
              const wName = Object.keys(worker)[0];
              const wVal = Object.values(worker)[0];
              const wSt = STATUS_MAP[wVal.state] || STATUS_MAP.Active;
              return (
                <div key={i} className="sd-basic-row">
                  <span className="font-mono">{wName}</span>
                  <span style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr" }}>
                    <span className="sd-status-inline"><span className="sd-status-dot" style={{ background: wSt.dotColor }} />{wSt.label}</span>
                    <span className="font-mono">{wVal.deadline ? utcToLocalTimeParser(wVal.deadline) : "Unknown"}</span>
                    <span className="font-mono">{wVal.expected_end ? utcToLocalTimeParser(wVal.expected_end) : "Unknown"}</span>
                  </span>
                </div>
              );
            })}
          </section>
        </>
      )}

      {/* Resource Information */}
      <h2 className="sd-section-title">Resource Information</h2>
      {userStatus !== "active" && (
        <div className="sd-info-banner">
          Please log in to access resources filtering by time frame.
        </div>
      )}
      {userStatus === "active" && (
        <div className="sd-time-controls">
          <span>From</span>
          <div className="sd-time-input">
            <CalendarDateTime
              id="siteDetailCalendar1"
              name="siteDetailCalendar"
              offset={0}
              time={startTime && startTime.toString().replace(/-/g, "/")}
              onTimeChange={(v) => setStartTime(formatTime(v))}
            />
          </div>
          <span style={{ marginLeft: 6 }}>To</span>
          <div className="sd-time-input">
            <CalendarDateTime
              id="siteDetailCalendar2"
              name="siteDetailCalendar"
              offset={-1}
              time={endTime && endTime.toString().replace(/-/g, "/")}
              onTimeChange={(v) => setEndTime(formatTime(v))}
            />
          </div>
          <button className="sd-btn-primary" onClick={handleRefresh} disabled={refreshing}>
            {refreshing ? "Loading…" : "Refresh"}
          </button>
          <button className="sd-btn-outline" onClick={() => window.location.reload()}>
            Reset
          </button>
        </div>
      )}

      {/* Site Resource Summary */}
      <h3 className="sd-subsection-title">Site Resource Summary</h3>
      {data.name && <SiteDetailTable data={data} status={data.status} />}

      {/* Host Resources */}
      <div className="sd-host-heading">
        <h3 className="sd-subsection-title" style={{ margin: 0 }}>Host Resources</h3>
        <span className="sd-host-chip">{hosts.length} hosts</span>
      </div>

      <div className="sd-host-list">
        {hosts.map((host, i) => {
          const hostState = getHostStatus(host);
          const hSt = STATUS_MAP[hostState] || STATUS_MAP.Active;
          const isOpen = !!openHosts[i];

          return (
            <section key={i} className="sd-host-card">
              <button className="sd-host-toggle" onClick={() => toggleHost(i)}>
                <span className="sd-host-name">{host.Name}</span>
                <span className="sd-status-inline">
                  <span className="sd-status-dot" style={{ background: hSt.dotColor }} />
                  <span>{hSt.label}</span>
                </span>
                <ChevronDown size={15} style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.15s" }} />
              </button>
              {isOpen && (
                <div className="sd-host-body">
                  <SiteDetailTable data={host} status={{ state: hostState }} />
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
