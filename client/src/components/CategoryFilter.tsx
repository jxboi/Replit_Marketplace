import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All",
  "Electronics",
  "Fashion",
  "Home & Garden",
  "Sports",
  "Toys & Games",
  "Books",
  "Vehicles",
  "Other",
];

interface CategoryFilterProps {
  selected: string;
  onSelect: (category: string) => void;
}

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="border-b bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex gap-3 overflow-x-auto pb-4 pt-4 scrollbar-hide">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => onSelect(category)}
              className={cn(
                "whitespace-nowrap rounded-full border-2 px-4 py-2 text-sm font-medium transition-colors",
                selected === category
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-foreground hover-elevate active-elevate-2"
              )}
              data-testid={`button-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export { CATEGORIES };
