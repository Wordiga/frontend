"use client";

import CalendarIcon from "@/shared/assets/icons/calendar_1.svg?react";
import { cn } from "@/shared/lib/utils";
import { Card, CardContent } from "@/shared/ui/card";

interface MonthOptionCardProps {
  label: string;
  selected: boolean;
  onSelect: () => void;
}

export function MonthOptionCard({
  label,
  selected,
  onSelect,
}: MonthOptionCardProps) {
  return (
    <Card
      role="button"
      aria-pressed={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "cursor-pointer py-6 text-center ring-1 ring-zinc-200 transition-colors",
        selected ? "ring-2 ring-zinc-800" : "",
      )}
    >
      <CardContent className="flex flex-col items-center gap-3">
        <CalendarIcon className="size-5 [&_path]:fill-zinc-800" />
        <span className="text-body-medium">{label}</span>
      </CardContent>
    </Card>
  );
}
