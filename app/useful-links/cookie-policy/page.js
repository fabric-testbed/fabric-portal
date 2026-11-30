import React from "react";
import Link from "next/link";

const sectionHeaderStyle = {
  padding: "9px 14px",
  borderBottom: "1px solid var(--fp-border)",
  fontSize: 11.5,
  fontWeight: 600,
  letterSpacing: ".07em",
  textTransform: "uppercase",
  color: "var(--fp-ink)",
};

const sectionBodyStyle = {
  padding: "12px 14px",
  fontSize: 13,
  lineHeight: 1.7,
  color: "var(--fp-ink-body)",
};

const linkStyle = { color: "var(--fp-blue)" };

export default function CookiePolicy() {
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "14px 18px 40px" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--fp-ink)", margin: "0 0 16px" }}>
        FABRIC Portal Cookie Policy
      </h1>

      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>Cookie Details</div>
        <div style={sectionBodyStyle}>
          <p style={{ margin: "0 0 10px" }}>
            We use cookies to allow our experimenters to provision resources in the{" "}
            <a href="https://whatisfabric.net" target="_blank" rel="noopener noreferrer" style={linkStyle}>FABRIC testbed</a>{" "}
            via the FABRIC Portal (&lsquo;Portal&rsquo;). This policy is intended to inform you about what cookies are; what the cookies we use are for and to help you understand your choices.
          </p>
        </div>
      </section>

      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>What is a Cookie?</div>
        <div style={sectionBodyStyle}>
          <p style={{ margin: "0 0 10px" }}>
            A cookie is a small text file which is sent from our Portal server, and placed on your computer (laptop, mobile device etc.) when you browse the Portal. They hold only a modest amount of data, and allow the server to recognise your computer&rsquo;s browser and respond accordingly.
          </p>
          <p style={{ margin: 0 }}>
            You can find more information about cookies at{" "}
            <a href="http://www.allaboutcookies.org/" target="_blank" rel="noopener noreferrer" style={linkStyle}>www.allaboutcookies.org</a>{" "}
            and{" "}
            <a href="http://www.youronlinechoices.eu/" target="_blank" rel="noopener noreferrer" style={linkStyle}>www.youronlinechoices.eu</a>.
          </p>
        </div>
      </section>

      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>Consent to Allow Cookies</div>
        <div style={sectionBodyStyle}>
          <p style={{ margin: 0 }}>
            We are required to identify users requesting our testbed resources, thus the use of the Portal requires cookies to be enabled. Disabling cookies will disallow your use of the Portal.
          </p>
        </div>
      </section>

      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>What Cookies Do We Use?</div>
        <div style={sectionBodyStyle}>
          <p style={{ margin: "0 0 10px" }}>
            We set First Party cookies. Only the Portal and the associated FABRIC System Services can set or read them.
          </p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li style={{ marginBottom: 8 }}>
              We use a persistent cookie (which stays on your device for a set period of time or until you delete it) to keep track of your consent to the cookie policy.
            </li>
            <li style={{ marginBottom: 8 }}>
              We use session cookies (which expire once you close your web browser) to provide you with services while you are logged to the Portal via{" "}
              <a href="https://cilogon.org" target="_blank" rel="noopener noreferrer" style={linkStyle}>CI Logon</a>{" "}
              and using the Portal to create your experiments. See the{" "}
              <a href="https://www.cilogon.org/privacy" target="_blank" rel="noopener noreferrer" style={linkStyle}>CILogon Privacy Policy</a>{" "}
              for details of how CILogon manages your information.
            </li>
            <li>
              We do not use tracking, web analytics or any other third-party cookies.
            </li>
          </ul>
        </div>
      </section>

      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", marginBottom: 12 }}>
        <div style={sectionHeaderStyle}>Which Information Do We Share?</div>
        <div style={sectionBodyStyle}>
          <p style={{ margin: 0 }}>
            We collect and report aggregate statistics about FABRIC facility use based on identity attributes of our users made available to us by their respective institutional identity providers via CI Logon. These attributes include the institution they belong to and whether they are staff, faculty or students. For more information, see the more detailed{" "}
            <Link href="/useful-links/privacy-policy" style={linkStyle}>privacy policy</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
