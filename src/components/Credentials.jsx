import { googleReviews, tripadvisor } from "../data";

function GoogleMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r="36" fill="#fff" stroke="rgba(36,30,24,0.12)" strokeWidth="1.5" />
      <g transform="translate(12 12)">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
      </g>
    </svg>
  );
}

function TripAdvisorMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r="36" fill="#00AA6C" />
      <path fill="#fff" d="M36 16c-1.4 2.2-2.2 3.6-2.6 5.2 2.4-.4 4.8.2 6.6 1.6-1.2-2.6-2.4-4.4-4-6.8zM22 22c1.6 2.4 2.2 4.2 2.2 6.4-2.8-.2-5.2.6-7.2 2.2 1.4-3.4 2.8-5.8 5-8.6z" />
      <ellipse cx="36" cy="42" rx="18" ry="16" fill="#fff" />
      <circle cx="28.5" cy="40" r="7.2" fill="#00AA6C" />
      <circle cx="43.5" cy="40" r="7.2" fill="#00AA6C" />
      <circle cx="28.5" cy="40" r="3.1" fill="#241e18" />
      <circle cx="43.5" cy="40" r="3.1" fill="#241e18" />
      <path fill="#00AA6C" d="M33.2 46.5h5.6L36 51.2z" />
    </svg>
  );
}

function UdyamMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <rect x="1" y="1" width="70" height="70" rx="10" fill="#fffcf8" stroke="#0a3d62" strokeWidth="2" />
      <rect x="12" y="14" width="48" height="3.2" fill="#FF9933" />
      <rect x="12" y="17.2" width="48" height="3.2" fill="#f4f1ea" />
      <rect x="12" y="20.4" width="48" height="3.2" fill="#138808" />
      <text x="36" y="44" textAnchor="middle" fill="#0a3d62" fontFamily="Mulish, sans-serif" fontSize="13" fontWeight="800" letterSpacing="0.5">
        UDYAM
      </text>
      <text x="36" y="56" textAnchor="middle" fill="#0a3d62" fontFamily="Mulish, sans-serif" fontSize="6.5" fontWeight="700" letterSpacing="1.1">
        REGISTRATION
      </text>
    </svg>
  );
}

function TourismMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r="34" fill="none" stroke="#1a4731" strokeWidth="2" />
      <circle cx="36" cy="36" r="28" fill="none" stroke="#1a4731" strokeWidth="1" />
      <path fill="#1a4731" d="M14 46h44v3H14z" />
      <path fill="#1a4731" d="M18 46 30 28l8 12 6-8 12 14H18z" />
      <circle cx="48" cy="26" r="3" fill="#9a7340" />
    </svg>
  );
}

function InstitutesMark() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <rect x="1" y="1" width="70" height="70" rx="36" fill="#1a4731" />
      <path fill="#fffcf8" d="M36 16 52 48H20z" />
      <path fill="#1a4731" d="M36 28 44 48H28z" />
      <path stroke="#9a7340" strokeWidth="2" strokeLinecap="round" d="M24 52h24" />
    </svg>
  );
}

const marks = [
  {
    name: "Google",
    note: `${googleReviews.rating} · ${googleReviews.count} reviews`,
    logo: <GoogleMark />,
    href: googleReviews.href,
  },
  { name: "TripAdvisor", note: "Certified", logo: <TripAdvisorMark />, href: tripadvisor },
  { name: "Udyam", note: "Registered", logo: <UdyamMark /> },
  { name: "Tourism department", note: "Certified", logo: <TourismMark /> },
  { name: "Mountaineering institutes", note: "NIM · HMI · ABVIMAS", logo: <InstitutesMark /> },
];

export default function Credentials() {
  return (
    <section className="marks" id="credentials">
      <div className="wrap">
        <div className="section-head center">
          <p className="kicker">Credentials</p>
          <h2>The certificates we carry.</h2>
          <p>Google, TripAdvisor, Udyam, the tourism department, and the mountaineering institutes.</p>
        </div>
        <ul className="mark-row">
          {marks.map((mark) => {
            const body = (
              <>
                <span className="mark-logo">{mark.logo}</span>
                <strong>{mark.name}</strong>
                <span>{mark.note}</span>
              </>
            );
            return (
              <li key={mark.name}>
                {mark.href ? (
                  <a href={mark.href} target="_blank" rel="noreferrer">
                    {body}
                  </a>
                ) : (
                  body
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
