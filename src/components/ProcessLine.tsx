interface Step { title: string; text: string }

/** Three steps rendered as a clean, static vertical list — no sticky stacking. */
export default function ProcessLine({ steps }: { steps: Step[] }) {
  return (
    <ol className="flex flex-col gap-5">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className="rounded-2xl border border-sage bg-[#FBF9F5] px-6 py-6 shadow-[0_14px_34px_-18px_rgba(27,46,40,0.14)] sm:px-8 sm:py-7"
        >
          <div className="flex items-center justify-between gap-4 border-b border-sage/70 pb-3">
            <p className="text-sm font-medium text-terracotta">Step 0{i + 1}</p>
            <span aria-hidden="true" className="text-xs text-muted-ink">0{i + 1} / 0{steps.length}</span>
          </div>
          <h3 className="mt-4 font-display text-[1.4rem] leading-snug font-medium text-forest sm:text-[1.65rem]">
            {s.title}
          </h3>
          <p className="mt-2.5 max-w-[54ch] text-muted-ink">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
