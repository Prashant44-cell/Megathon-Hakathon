"use client";

import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { FaqItem } from "@/lib/cit-data";

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const filtered = faqs.filter((f) =>
    [f.category, f.question, f.answer]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  return (
    <div className="space-y-4">
      <label className="relative block max-w-md">
        <span className="sr-only">Search FAQs</span>
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c708a]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search frequently asked questions..."
          className="w-full rounded-xl border border-[#b6c6de] bg-[#f8fafd] py-2.5 pr-4 pl-10 text-sm text-[#091e3a] focus:border-[#1246b5] focus:bg-white focus:outline-none"
        />
      </label>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-[#d7e1ef] bg-[#f8fafd] p-5 text-sm text-[#5c708a]">
          No FAQ entries match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-[#d7e1ef] bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#f8fafd]"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1246b5]">
                      {item.category}
                    </span>
                    <div className="mt-0.5 font-display text-base font-bold text-[#091e3a]">
                      {item.question}
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5c708a] transition-transform ${
                      isOpen ? "rotate-180 text-[#1246b5]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#d7e1ef] bg-[#f8fafd] px-5 py-4 text-sm leading-relaxed text-[#3e526b]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
