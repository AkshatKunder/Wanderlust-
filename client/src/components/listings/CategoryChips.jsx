import {
  BedDouble, Building2, Castle, Flame, Mountain, Palmtree, Sailboat, Tent, Umbrella, Waves,
} from "lucide-react";
import { CATEGORIES } from "../../data/categories";

const ICONS = {
  trending: Flame,
  rooms: BedDouble,
  cities: Building2,
  mountains: Mountain,
  pools: Waves,
  camping: Tent,
  boats: Sailboat,
  beach: Umbrella,
  castles: Castle,
  tropical: Palmtree,
};

export default function CategoryChips({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1.5 lg:mx-0 lg:flex-wrap lg:px-1"
    >
      {CATEGORIES.map((category) => {
        const selected = value === category.id;
        const Icon = ICONS[category.id];
        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(category.id)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
              selected
                ? "border-ink bg-ink text-on-ink"
                : "border-line bg-surface text-muted hover:border-muted hover:text-ink"
            }`}
          >
            {Icon ? <Icon className="h-4 w-4" /> : null}
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
