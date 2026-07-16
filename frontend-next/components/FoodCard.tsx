import { Food } from "@/lib/types";

const SPICE_LABEL: Record<string, string> = {
  mild: "🌶",
  medium: "🌶🌶",
  spicy: "🌶🌶🌶",
};

export default function FoodCard({
  food,
  onAdd,
}: {
  food: Food;
  onAdd: () => void;
}) {
  return (
    <div className="border border-clay/20 rounded-card p-4 bg-white/40 flex flex-col">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={food.veg ? "veg-dot" : "nonveg-dot"} />
          <h3 className="font-display text-lg leading-tight">{food.name}</h3>
        </div>
        <span className="font-mono text-sm text-clay whitespace-nowrap">
          {SPICE_LABEL[food.spice_level] || ""}
        </span>
      </div>
      <p className="text-xs text-clay mt-1">{food.cuisine}</p>
      {food.description && (
        <p className="text-sm text-ink/70 mt-2 flex-1">{food.description}</p>
      )}
      <div className="flex items-center justify-between mt-4">
        <span className="font-mono text-lg text-chili">₹{food.price.toFixed(0)}</span>
        <button
          onClick={onAdd}
          disabled={!food.in_stock}
          className="px-3 py-1.5 text-sm rounded-card bg-saffron text-ink font-medium hover:bg-saffron/90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {food.in_stock ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </div>
  );
}
