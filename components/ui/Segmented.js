/** The app's segmented control: one choice always selected. */
export default function Segmented({ label, options, value, onChange, className = "" }) {
  return (
    <div role="group" aria-label={label} className={`flex gap-1 rounded-control bg-fill p-1 ${className}`}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.value)}
            className={`h-11 flex-1 whitespace-nowrap rounded-[9px] px-2 sm:px-4 text-sm font-semibold transition-colors duration-200 ${
              on ? "bg-ink text-white" : "text-ink hover:bg-line"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
