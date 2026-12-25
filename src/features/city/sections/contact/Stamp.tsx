/** A pixel postage stamp with a pink trumpet flower, drawn as SVG squares. */
const FLOWER = [
  '...pp...',
  '..pPPp..',
  '.pPyyPp.',
  'pPyyyyPp',
  '.pPyyPp.',
  '..pPPp..',
  '...gg...',
  '..g.g...',
  '....g...',
];
const FCOL: Record<string, string> = {
  p: '#E0659C',
  P: '#F49AC1',
  y: '#FFD866',
  g: '#2F8F46',
};
export function Stamp() {
  return (
    <div className="stamp" aria-hidden="true">
      <svg viewBox="0 0 8 9" shapeRendering="crispEdges">
        {FLOWER.flatMap((row, y) =>
          [...row].map((ch, x) =>
            FCOL[ch] ? (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill={FCOL[ch]}
              />
            ) : null,
          ),
        )}
      </svg>
      <span>INDIA</span>
      <b>₹5</b>
    </div>
  );
}

/** Today's date in Bengaluru, as a postmark would show it. */
const POSTMARK = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: '2-digit',
  timeZone: 'Asia/Kolkata',
});
const postmarkDate = () => POSTMARK.format(new Date()).toUpperCase();

/** A round Bengaluru postmark with today's date. */
export function Postmark() {
  return (
    <div className="postmark" aria-hidden="true">
      <span>BENGALURU</span>
      <b>{postmarkDate()}</b>
    </div>
  );
}
