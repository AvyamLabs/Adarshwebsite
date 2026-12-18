/** Usage: <SearchInput value={query} onChange={setQuery} label={label} placeholder={placeholder} /> */

import { Search } from "lucide-react";
import { useId } from "react";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
};

export function SearchInput({ value, onChange, label, placeholder }: SearchInputProps) {
  const id = useId();

  return (
    <div className="relative w-full max-w-md">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-12 w-full rounded-full border border-input bg-card pr-4 pl-11 text-foreground shadow-soft-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}
