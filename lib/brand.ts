/** Fixed brand colours for places that cannot read the CSS theme (generated images, icons). */
export const BRAND = {
  paper: "#fbfaf6",
  ink: "#2a1b1b",
  muted: "#7a6a62",
  tile: "#f1ece4",
  border: "#e6dfd5",
  burgundy: "#6e1a2a",
  gold: "#b58a2e",
} as const

/** The logo mark as a standalone SVG, with the brand colours baked in. */
export const LOGO_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="a" gradientUnits="userSpaceOnUse" x1="-69.657204" y1="-10.358614" x2="-69.881248" y2="49.89999" gradientTransform="translate(-0.64608358,-0.08178652)"><stop offset="0" stop-color="#6e1a2a"/><stop offset="0.66" stop-color="#b58a2e"/></linearGradient><linearGradient id="b" gradientUnits="userSpaceOnUse" x1="-69.657204" y1="-10.358614" x2="-69.881248" y2="49.89999" gradientTransform="translate(263.91633,-116.11414)"><stop offset="0" stop-color="#6e1a2a"/><stop offset="0.66" stop-color="#b58a2e"/></linearGradient></defs><rect fill="#6e1a2a" width="13.080262" height="38.261715" x="-174.71837" y="110.02875" transform="matrix(-0.005247,-0.99998623,0.56984517,-0.82175208,0,0)"/><rect fill="#6e1a2a" width="13.080262" height="38.261715" x="-129.21263" y="59.614971" transform="matrix(-0.005247,-0.99998623,0.56984517,-0.82175208,0,0)"/><rect fill="#6e1a2a" width="13.080262" height="38.261715" x="-111.3819" y="6.9038715" transform="matrix(-0.57148341,-0.82061362,0.00325204,-0.99999471,0,0)"/><rect fill="url(#a)" width="16.511719" height="52.48035" x="-76.829117" y="-11.549321" transform="matrix(-0.45271801,-0.89165375,0.00237096,-0.99999719,0,0)"/><rect fill="url(#b)" width="16.511719" height="52.48035" x="187.73331" y="-127.58164" transform="matrix(0.45271801,0.89165375,-0.00237096,0.99999719,0,0)"/></svg>'

export const LOGO_DATA_URI = `data:image/svg+xml;base64,${Buffer.from(LOGO_SVG).toString("base64")}`
