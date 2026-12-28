/** The giggon.ai agent. `onInk` switches to the lighter hat used on black. */
export default function Character({ className = "", style, tip = false, onInk = false }) {
  const hat = onInk ? "#6F96E0" : "#24509E";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 30 34"
      className={`overflow-visible ${tip ? "char-tip" : ""} ${className}`}
      style={style}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M13 12h4a11 11 0 0 1 0 22h-4a11 11 0 0 1 0-22zM11.5 18.5a2 2 0 0 0-2 2v5a2 2 0 0 0 4 0v-5a2 2 0 0 0-2-2zM18.5 18.5a2 2 0 0 0-2 2v5a2 2 0 0 0 4 0v-5a2 2 0 0 0-2-2z"
      />
      <rect className="char-lid" x="9" y="18" width="12" height="10.5" fill="currentColor" />
      <g className="char-hat">
        <path d="M5 13C5 6 9.5 2 15 2C20.5 2 25 6 25 13Z" fill={hat} />
        <rect x="13.3" y="0.6" width="3.4" height="11.4" rx="1.7" fill={hat} />
        <rect x="13.3" y="0.6" width="3.4" height="11.4" rx="1.7" fill="#fff" opacity="0.2" />
        <rect x="1" y="10.8" width="28" height="3.6" rx="1.8" fill={hat} />
      </g>
    </svg>
  );
}
