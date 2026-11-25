import React from "react";
import safeParse from "@/utils/safeHtml";

function Modal({ id, title, link, content }) {
  const handleSignup = () => {
    window.open(link, "_blank");
  };

  return (
    <div>
      <div
        className="modal fade"
        id={id}
        tabIndex="-1"
        role="dialog"
        aria-labelledby={`${id}-title`}
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id={`${id}-title`}>
                {title}
              </h5>
            </div>
            <div className="modal-body">
              {safeParse(content)}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSignup}
                data-bs-dismiss="modal"
              >
                Request
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Modal;
