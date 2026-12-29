import Link from "next/link"

/**
 * The original Wine Match mark and two-tone wordmark, recoloured with the
 * theme: burgundy where it was indigo, fading to gold where it was mint.
 */
export function Logo() {
  return (
    <Link
      href="/"
      aria-label="Wine Match, home"
      className="flex items-center gap-1.5"
    >
      <svg
        viewBox="0 0 120 120"
        className="size-10 text-primary"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="wm-logo-a"
            gradientUnits="userSpaceOnUse"
            x1="-69.657204"
            y1="-10.358614"
            x2="-69.881248"
            y2="49.89999"
            gradientTransform="translate(-0.64608358,-0.08178652)"
          >
            <stop offset="0" stopColor="var(--primary)" />
            <stop offset="0.66" stopColor="var(--gold)" />
          </linearGradient>
          <linearGradient
            id="wm-logo-b"
            gradientUnits="userSpaceOnUse"
            x1="-69.657204"
            y1="-10.358614"
            x2="-69.881248"
            y2="49.89999"
            gradientTransform="translate(263.91633,-116.11414)"
          >
            <stop offset="0" stopColor="var(--primary)" />
            <stop offset="0.66" stopColor="var(--gold)" />
          </linearGradient>
        </defs>
        <rect
          fill="currentColor"
          width="13.080262"
          height="38.261715"
          x="-174.71837"
          y="110.02875"
          transform="matrix(-0.005247,-0.99998623,0.56984517,-0.82175208,0,0)"
        />
        <rect
          fill="currentColor"
          width="13.080262"
          height="38.261715"
          x="-129.21263"
          y="59.614971"
          transform="matrix(-0.005247,-0.99998623,0.56984517,-0.82175208,0,0)"
        />
        <rect
          fill="currentColor"
          width="13.080262"
          height="38.261715"
          x="-111.3819"
          y="6.9038715"
          transform="matrix(-0.57148341,-0.82061362,0.00325204,-0.99999471,0,0)"
        />
        <rect
          fill="url(#wm-logo-a)"
          width="16.511719"
          height="52.48035"
          x="-76.829117"
          y="-11.549321"
          transform="matrix(-0.45271801,-0.89165375,0.00237096,-0.99999719,0,0)"
        />
        <rect
          fill="url(#wm-logo-b)"
          width="16.511719"
          height="52.48035"
          x="187.73331"
          y="-127.58164"
          transform="matrix(0.45271801,0.89165375,-0.00237096,0.99999719,0,0)"
        />
      </svg>
      <span className="text-xl font-bold tracking-tight whitespace-nowrap">
        Wine <span className="text-primary">Match</span>
      </span>
    </Link>
  )
}
