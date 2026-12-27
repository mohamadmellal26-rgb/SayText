import React from "react";
import "./TrustedBy.css";

interface LogoItem {
  id: string;
  name: string;
  brandColor: string;
  render: () => React.ReactNode;
}

const LOGOS: LogoItem[] = [
  // Row 1
  {
    id: "twilio",
    name: "Twilio",
    brandColor: "#F22F46",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-badge" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="brand-wordmark brand-wordmark--bold">twilio</span>
      </span>
    ),
  },
  {
    id: "disney",
    name: "The Walt Disney Studios",
    brandColor: "#113CCF",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--serif">
          The Walt Disney Studios
        </span>
      </span>
    ),
  },
  {
    id: "kpn",
    name: "KPN",
    brandColor: "#00C300",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--bold">kpn</span>
      </span>
    ),
  },
  {
    id: "stripe",
    name: "Stripe",
    brandColor: "#635BFF",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--stripe">stripe</span>
      </span>
    ),
  },
  {
    id: "telus",
    name: "TELUS Digital",
    brandColor: "#4B286D",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--bold">
          TELUS Digital
        </span>
      </span>
    ),
  },
  {
    id: "cisco",
    name: "Cisco",
    brandColor: "#049FD9",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="brand-wordmark brand-wordmark--caps">CISCO</span>
      </span>
    ),
  },

  // Row 2
  {
    id: "epic-games",
    name: "Epic Games",
    brandColor: "#2F2D2E",
    render: () => (
      <span className="brand-lockup brand-stack">
        <span className="brand-wordmark brand-wordmark--caps">EPIC</span>
        <span className="brand-sub">GAMES</span>
      </span>
    ),
  },
  {
    id: "nvidia",
    name: "NVIDIA",
    brandColor: "#76B900",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--caps">NVIDIA</span>
      </span>
    ),
  },
  {
    id: "revolut",
    name: "Revolut",
    brandColor: "#0075EB",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--bold">Revolut</span>
      </span>
    ),
  },
  {
    id: "meta",
    name: "Meta",
    brandColor: "#0668E1",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--bold">∞ Meta</span>
      </span>
    ),
  },
  {
    id: "zoom",
    name: "Zoom",
    brandColor: "#2D8CFF",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--bold">zoom</span>
      </span>
    ),
  },
  {
    id: "ramp",
    name: "Ramp",
    brandColor: "#1F2937",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--bold">ramp</span>
      </span>
    ),
  },

  // Row 3
  {
    id: "ibm",
    name: "IBM",
    brandColor: "#054ADA",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--ibm">IBM</span>
      </span>
    ),
  },
  {
    id: "t-mobile",
    name: "T-Mobile",
    brandColor: "#E20074",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--ibm">T</span>
      </span>
    ),
  },
  {
    id: "klarna",
    name: "Klarna",
    brandColor: "#FFB3C7",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--bold">Klarna.</span>
      </span>
    ),
  },
  {
    id: "harvey",
    name: "Harvey",
    brandColor: "#18181B",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--serif">Harvey</span>
      </span>
    ),
  },
  {
    id: "salesforce",
    name: "Salesforce",
    brandColor: "#00A1E0",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-pill">salesforce</span>
      </span>
    ),
  },
  {
    id: "adobe",
    name: "Adobe",
    brandColor: "#FF0000",
    render: () => (
      <span className="brand-lockup">
        <span className="brand-wordmark brand-wordmark--bold">Adobe</span>
      </span>
    ),
  },
];

export interface TrustedByProps {
  title?: string;
  ctaLabel?: string;
  ctaHref?: string;
  logos?: LogoItem[];
}

export const TrustedBy: React.FC<TrustedByProps> = ({
  title = "Trusted by leading developers and enterprises",
  ctaLabel = "Read all stories",
  ctaHref = "/stories",
  logos = LOGOS,
}) => {
  return (
    <section className="trusted-section" aria-labelledby="trusted-heading">
      <div className="trusted-header">
        <h2 id="trusted-heading" className="trusted-title">
          {title}
        </h2>
        <a href={ctaHref} className="trusted-cta">
          {ctaLabel}
        </a>
      </div>

      <div className="trusted-grid-frame">
        <div className="trusted-grid" role="list">
          {logos.map((logo) => (
            <div
              key={logo.id}
              className="trusted-logo-cell"
              role="listitem"
              aria-label={logo.name}
              style={{ "--brand-color": logo.brandColor } as React.CSSProperties}
            >
              {logo.render()}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedBy;