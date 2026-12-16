"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/primitives";

interface HeroSearchBarProps {
  initialQuery?: string;
  placeholder?: string;
  onSearch?: (query: string) => void;
}

export function HeroSearchBar({
  initialQuery = "",
  placeholder = "Search UI kits, Next.js templates, icons, creators...",
  onSearch,
}: HeroSearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (onSearch) {
      onSearch(trimmed);
      return;
    }
    const target = trimmed
      ? `/products?search=${encodeURIComponent(trimmed)}`
      : "/products";
    router.push(target);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full items-center gap-2 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-md"
    >
      <div className="flex flex-1 items-center gap-2.5 pl-3">
        <Search className="h-5 w-5 shrink-0 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Search digital products"
          className="h-10 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </div>
      <Button type="submit" variant="primary" size="md" className="shrink-0">
        Search Assets
      </Button>
    </form>
  );
}
