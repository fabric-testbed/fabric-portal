import React from "react";
import { X } from "lucide-react";
import safeParse from "@/utils/safeHtml";

const Banner = ({ notice, onDismiss }) => {
  return (
    <div className="notice-banner" role="alert">
      <div>
        <span className="me-2">{safeParse(notice.content)} </span>
        {notice.link && (
          <a href={notice.link} target="_blank" rel="noreferrer">
            &gt;&gt;&gt;{notice.title}
          </a>
        )}
      </div>
      <button type="button" className="notice-banner-close" onClick={onDismiss} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );
};

export default Banner;
