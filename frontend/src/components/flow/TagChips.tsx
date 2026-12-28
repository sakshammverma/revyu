import type { TagConfig } from "@/lib/flow/api";

interface Props {
  tags: TagConfig[];
  selected: Set<string>;
  onToggle: (tagId: string) => void;
  groupLabel?: string;
}

// FR-4: zero or more tags selectable. FR-5: outlet-configured set.
export function TagChips({ tags, selected, onToggle, groupLabel = "Select what stood out" }: Props) {
  return (
    <div className="flex flex-wrap gap-2.5" role="group" aria-label={groupLabel}>
      {tags.map((tag) => {
        const active = selected.has(tag.id);
        return (
          <button
            key={tag.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(tag.id)}
            className={`min-h-[48px] px-4 py-2 text-[1.0625rem] font-semibold leading-tight rounded-full border-2 transition-colors duration-150 cursor-pointer flex items-center gap-1.5 active:scale-95 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 ${
              active
                ? "bg-night text-white border-night"
                : "bg-white text-ink border-white hover:border-night"
            }`}
          >
            {active && (
              <svg className="w-4 h-4 text-gold stroke-[3.5] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
            <span>{tag.label}</span>
          </button>
        );
      })}
    </div>
  );
}
