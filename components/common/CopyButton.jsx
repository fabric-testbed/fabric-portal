'use client';

import { useCopyToClipboard } from 'usehooks-ts';
import { useState } from 'react';
import dynamic from 'next/dynamic';

// Prevent SSR for react-bootstrap overlays
const OverlayTrigger = dynamic(
  () => import('react-bootstrap/OverlayTrigger'),
  { ssr: false }
);

const Tooltip = dynamic(
  () => import('react-bootstrap/Tooltip'),
  { ssr: false }
);

const renderTooltip = (id, content) => (
  <Tooltip id={id} style={{ maxWidth: 280, wordBreak: "break-all" }}>
    {content}
  </Tooltip>
);

export default function CopyButton({ showCopiedValue, id }) {
  const [, copy] = useCopyToClipboard();
  const [show, setShow] = useState(false);

  const overlayText = showCopiedValue
    ? `Copied: ${id}`
    : 'Copied!';

  const handleCopy = async () => {
    await copy(id);
    setShow(true);
    setTimeout(() => setShow(false), 2000);
  };

  return (
    <OverlayTrigger
      show={show}
      placement="top"
      delay={{ show: 100, hide: 300 }}
      overlay={renderTooltip(`copy-success-${id}`, overlayText)}
    >
      <button
        type="button"
        onClick={handleCopy}
        onMouseLeave={() => setShow(false)}
        style={{
          display: "inline-flex", alignItems: "center",
          border: "1px solid var(--fp-blue)", color: "var(--fp-blue)", background: "var(--fp-surface)",
          fontSize: 12, fontWeight: 600, padding: "0 10px", height: 28,
          cursor: "pointer",
        }}
      >
        Copy
      </button>
    </OverlayTrigger>
  );
}
