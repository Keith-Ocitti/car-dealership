"use client";

import { useState, useRef, useEffect } from "react";
import { FileDown, FileSpreadsheet, FileText } from "lucide-react";

type ExportOption = "pdf" | "excel";

interface ExportDropdownProps {
  onExport: (format: ExportOption) => void;
  label?: string;
}

export function ExportDropdown({ onExport, label = "Export" }: ExportDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] hover:bg-[var(--card-hover)] transition-colors"
      >
        <FileDown className="w-5 h-5" />
        {label}
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-44 rounded-lg bg-[var(--card)] border border-[var(--border)] shadow-lg py-1 z-10">
          <button
            onClick={() => {
              onExport("pdf");
              setOpen(false);
            }}
            className="flex items-center gap-2 w-full px-4 py-2 text-left hover:bg-[var(--card-hover)]"
          >
            <FileText className="w-4 h-4" />
            Export PDF
          </button>
          <button
            onClick={() => {
              onExport("excel");
              setOpen(false);
            }}
            className="flex items-center gap-2 w-full px-4 py-2 text-left hover:bg-[var(--card-hover)]"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </button>
        </div>
      )}
    </div>
  );
}
