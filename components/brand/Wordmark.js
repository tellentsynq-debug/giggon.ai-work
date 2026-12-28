import Character from "./Character";

/** Size it with font-size: the character scales with the letters. */
export default function Wordmark({ className = "", onInk = false }) {
  return (
    <span
      role="img"
      aria-label="giggon.ai"
      className={`inline-block whitespace-nowrap font-bold tracking-[-0.025em] ${className}`}
    >
      gigg
      <Character
        onInk={onInk}
        className="inline-block"
        style={{ width: "0.764em", height: "0.866em", verticalAlign: "-0.02em", margin: "0 0.01em" }}
      />
      n.ai
    </span>
  );
}
