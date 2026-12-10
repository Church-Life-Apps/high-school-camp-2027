type PlayBarProps = {
  playing: boolean;
  disabled: boolean;
  onToggle: () => void;
  /** 0–1 */
  progress: number;
  time: string;
  colors: { track: string; time: string; fill: string };
};

const PLAY = "bg-pink text-[#e000c2] hover:bg-[#e927ce] hover:text-[#c700ac] disabled:bg-[#84557d] disabled:text-[#683d63]";
const PAUSE = "bg-black text-white hover:bg-near-black hover:text-[#d8d8d8] disabled:bg-[#6c6c6c] disabled:text-[#898989]";

// Play Bar (components.md): Button (Play/Pause) + Progress Indicator.
// The time is huge display text, cropped by the bar on purpose; the fill
// uses difference blend so it inverts the time as it passes.
export default function PlayBar({ playing, disabled, onToggle, progress, time, colors }: PlayBarProps) {
  return (
    <div className="flex h-[60px]">
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-label={playing ? "Pause playlist" : "Play playlist"}
        className={`grid size-[60px] shrink-0 place-items-center rounded-l transition-colors focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-current disabled:cursor-not-allowed ${playing ? PAUSE : PLAY}`}
      >
        {playing ? (
          <svg aria-hidden viewBox="0 0 24 20" className="h-5 w-6" fill="currentColor">
            <rect width="8" height="20" />
            <rect x="16" width="8" height="20" />
          </svg>
        ) : (
          <svg aria-hidden viewBox="0 0 30 30" className="size-[30px]" fill="currentColor">
            <path d="M5 2.5v25L27.5 15z" />
          </svg>
        )}
      </button>

      <div
        role="progressbar"
        aria-label="Playback progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-valuetext={time}
        className="relative isolate min-w-0 flex-1 overflow-hidden rounded-r"
        style={{ backgroundColor: colors.track }}
      >
        <span
          aria-hidden
          className="absolute top-1/2 right-0 -translate-y-1/2 font-display text-[clamp(3.5rem,5.09vw,5.5rem)] leading-none tabular-nums"
          style={{ color: colors.time }}
        >
          {time}
        </span>
        <span
          className="absolute inset-y-0 left-0 mix-blend-difference transition-[width] duration-500 ease-linear"
          style={{ width: `${progress * 100}%`, backgroundColor: colors.fill }}
        />
      </div>
    </div>
  );
}
