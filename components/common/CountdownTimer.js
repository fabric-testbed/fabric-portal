import React, { useEffect, useState } from 'react';
import { AlertTriangle } from "lucide-react";

const CountdownTimer = (props) => {
  const [timeLeft, setTimeLeft] = useState(props.interval);

  useEffect(() => {
    if (timeLeft <= 0) {
      window.location.reload();
    }

    const intervalId = setInterval(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft]);

  return (
    <div style={{ fontSize: 12, color: "var(--fp-blue)", background: "var(--fp-blue-tint-fill)", border: "1px solid var(--fp-blue-tint-border)", padding: "8px 12px", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
      <AlertTriangle size={15} />
      <span>
        {props.text} The page will automatically refresh in{" "}
        <strong style={{ minWidth: 24, display: "inline-block", textAlign: "center" }}>{timeLeft}</strong>{" "}
        seconds, or{" "}
        <span
          style={{ fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}
          onClick={() => window.location.reload()}
        >
          reload the page
        </span>.
      </span>
    </div>
  );
};

export default CountdownTimer;
