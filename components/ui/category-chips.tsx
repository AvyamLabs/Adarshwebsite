/** Usage: <CategoryChips categories={categories} value={value} onChange={setValue} ariaLabel={label} /> */

type CategoryOption = {
  id: string;
  label: string;
};

type CategoryChipsProps = {
  categories: CategoryOption[];
  value: string;
  onChange: (category: string) => void;
  ariaLabel: string;
};

export function CategoryChips({ categories, value, onChange, ariaLabel }: CategoryChipsProps) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-2">
      {categories.map((category) => {
        const selected = category.id === value;

        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(category.id)}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-secondary hover:text-secondary"
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
