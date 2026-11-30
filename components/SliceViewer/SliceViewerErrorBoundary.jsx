import { Component } from "react";
import CopyButton from "../common/CopyButton";
import Link from "next/link";
import DeleteModal from "../common/DeleteModal";
import { toast } from "react-toastify";
import { default as portalData } from "../../services/portalData.json";
import sleep from "../../utils/sleep";
import { deleteSlice} from "../../services/sliceService.js";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import CalendarDateTime from "../common/CalendarDateTime.jsx";
import utcToLocalTimeParser from "../../utils/utcToLocalTimeParser.js";
import { LogIn, HelpCircle } from "lucide-react";

export default class SliceViewerErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service like AppSignal
    // logErrorToMyService(error, errorInfo);
    if (error.message) {
      console.log(`Failed to render the slice topology: ${error.message}`);
    }
  }

  handleDeleteSlice = async (id) => {
    try {
      await deleteSlice(id);
      // toast message to users when the api call is successfully done.
      toast.success("Slice deleted successfully.");
      await sleep(1000);
      window.location.reload();
    } catch (err) {
      toast.error("Failed to delete the slice.");
    }
  }

  render() {
    const { hasError } = this.state;
    const { slice, leaseStartTime, leaseEndTime } = this.props;
 
    const renderTooltip = (id, content) => (
      <Tooltip id={id}>
        {content}
      </Tooltip>
    );

    const btnOutline = {
      display: "inline-flex", alignItems: "center", gap: 5,
      border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
      fontSize: 12, fontWeight: 600, padding: "0 12px", height: 32,
      cursor: "pointer", textDecoration: "none", whiteSpace: "nowrap",
    };

    const btnDanger = {
      ...btnOutline,
      border: "1px solid #D9534F", color: "#D9534F",
    };

    const fieldLabel = {
      fontSize: 12, fontWeight: 500, color: "var(--fp-muted)", marginBottom: 2,
    };

    const fieldValue = {
      fontSize: 13, color: "var(--fp-ink-body)", marginBottom: 10,
    };

    const scMap = {
      "Nascent":        { bg: "rgba(27,58,92,0.12)",   color: "var(--fp-ink)" },
      "StableOK":       { bg: "rgba(30,122,69,0.12)",  color: "var(--fp-status-success-fg)" },
      "StableError":    { bg: "rgba(212,160,23,0.12)", color: "#B8860B" },
      "AllocatedOK":    { bg: "rgba(30,122,69,0.12)",  color: "var(--fp-status-success-fg)" },
      "AllocatedError": { bg: "rgba(212,160,23,0.12)", color: "#B8860B" },
      "Closing":        { bg: "rgba(155,163,174,0.12)", color: "var(--fp-muted)" },
      "Dead":           { bg: "rgba(155,163,174,0.12)", color: "var(--fp-muted)" },
      "Configuring":    { bg: "rgba(26,115,181,0.12)",  color: "var(--fp-blue)" },
      "Modifying":      { bg: "rgba(26,115,181,0.12)",  color: "var(--fp-blue)" },
      "ModifyError":    { bg: "rgba(212,160,23,0.12)", color: "#B8860B" },
      "ModifyOK":       { bg: "rgba(30,122,69,0.12)",  color: "var(--fp-status-success-fg)" },
    };
    const sc = scMap[slice.state] || { bg: "rgba(155,163,174,0.12)", color: "var(--fp-muted)" };

    if (hasError) {
      return (
        <div className="slice-page-container">
          <div style={{ marginBottom: 24 }} className="slice-viewer-container">
            {/* Header */}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, margin: "8px 0 12px" }}>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--fp-ink)", margin: 0 }}>
                  {slice.name}
                </h1>
                <span style={{
                  background: sc.bg, color: sc.color,
                  fontSize: 11, fontWeight: 600, padding: "3px 10px", letterSpacing: ".03em",
                }}>
                  {slice.state}
                </span>
                <a
                  href={portalData.learnArticles.guideToSliceBuilderSections["states"]}
                  target="_blank"
                  rel="noreferrer"
                  title="Learn about slice states"
                >
                  <HelpCircle size={15} color="#9BA3AE" />
                </a>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                {["StableOK", "ModifyOK", "StableError", "ModifyError"].includes(slice.state) && (
                  <DeleteModal
                    name={"Delete Slice"}
                    text={'Are you sure you want to delete this slice? This process cannot be undone but you can find deleted slices by checking the "Include Dead Slices" radio button on Experiments -> Slices page.'}
                    id={"delete-a-slice"}
                    onDelete={() => this.handleDeleteSlice(slice.slice_id)}
                    btnStyle={btnDanger}
                  />
                )}
                <Link href="/experiments/slices" style={btnOutline}>
                  <LogIn size={14} />
                  Back to Slice List
                </Link>
              </div>
            </div>

            {/* Content */}
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              {/* Error message */}
              <div style={{ flex: 1, border: "1px solid var(--fp-danger-tint-border)", background: "var(--fp-danger-tint-fill)", padding: "18px 22px", fontSize: 13, color: "var(--fp-status-error-fg)", lineHeight: 1.7 }}>
                <p style={{ margin: "0 0 10px", fontWeight: 600, fontSize: 15 }}>
                  Ooops, something went wrong in displaying this slice topology :(
                </p>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  <li style={{ marginBottom: 8 }}>
                    Please note that the Portal does not support all the slice and experiment management capabilities available in
                    Jupyter Hub and FABlib. Some newer features may still be in development.
                  </li>
                  <li style={{ marginBottom: 8 }}>
                    To learn more about which slice and experiment management features the Portal supports in the current version, please visit{" "}
                    <a href="https://learn.fabric-testbed.net/knowledge-base/fabric-portal-release-notes/" target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)", fontWeight: 600 }}>
                      FABRIC Portal Release Notes</a> and{" "}
                    <a href="https://learn.fabric-testbed.net/article-categories/portal/" target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)", fontWeight: 600 }}>
                      FABRIC Knowledge Base → Technical Guides → Portal</a>.
                  </li>
                  <li style={{ marginBottom: 8 }}>
                    If you believe you encountered a bug in the way the Portal visualizes or manages your slice, please <b>report this issue</b> in the{" "}
                    <a href="https://learn.fabric-testbed.net/forums/forum/fabric-general-questions-and-discussion/" target="_blank" rel="noreferrer" style={{ color: "var(--fp-blue)", fontWeight: 600 }}>
                      <LogIn size={12} style={{ verticalAlign: "middle", marginRight: 3 }} />FABRIC forum</a> and the FABRIC
                    development team will debug it soon. (Remember to include the <b>Slice ID</b> in the post.).
                  </li>
                </ul>
                <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14 }}>
                  <CopyButton
                    id={this.props.sliceID}
                    showCopiedValue={true}
                  />
                  <Link href="/experiments/slices" style={btnOutline}>
                    <LogIn size={14} />
                    Back to Slice List
                  </Link>
                </div>
              </div>

              {/* Details panel */}
              <div style={{ width: 380, flexShrink: 0, border: "1px solid var(--fp-border)" }}>
                <div style={{
                  fontSize: 11, fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase",
                  color: "var(--fp-ink)", padding: "9px 12px", borderBottom: "1px solid var(--fp-border)", background: "var(--fp-surface-alt)",
                }}>
                  Details
                </div>
                <div style={{ padding: "12px 14px" }}>
                  <div style={fieldLabel}>Project</div>
                  <div style={fieldValue}>
                    <Link href={`/projects/${slice.project_id}`} style={{ color: "var(--fp-blue)" }}>{slice.project_name}</Link>
                  </div>
                  <div style={fieldLabel}>Lease Start at</div>
                  <div style={fieldValue}>{utcToLocalTimeParser(leaseStartTime)}</div>
                  <div style={{ ...fieldLabel, display: "flex", alignItems: "center", gap: 4 }}>
                    Lease End at
                    {slice.state === "StableOK" && (
                      <OverlayTrigger
                        placement="right"
                        delay={{ show: 100, hide: 300 }}
                        overlay={renderTooltip("lease-end-tooltip", "You can extend up to 15 days as of now.")}
                      >
                        <HelpCircle size={14} color="#9BA3AE" />
                      </OverlayTrigger>
                    )}
                  </div>
                  {slice.state !== "StableOK" && (
                    <div style={fieldValue}>{leaseEndTime ? leaseEndTime.substring(0, 19) : ""}</div>
                  )}
                  {leaseEndTime && slice.state === "StableOK" && (
                    <div>
                      <div style={{ marginBottom: 8 }}>
                        <CalendarDateTime
                          key={`sliceViewerCalendar-${leaseEndTime}`}
                          id="sliceViewerCalendar"
                          name="sliceViewerCalendar"
                          offset={-1}
                          onTimeChange={this.props.onLeaseEndChange}
                          time={new Date(leaseEndTime.substring(0, 19).replace(/-/g, "/"))}
                        />
                      </div>
                      <button
                        type="button"
                        style={btnOutline}
                        onClick={this.props.onSliceExtend}
                      >
                        Extend
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
