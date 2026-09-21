"use client";

import { useState } from "react";

import ChevronDownIcon from "@/shared/assets/icons/chevron_down.svg?react";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

import type { PolicyBlock, PolicySlug } from "../model/policy-data";
import { getPolicy } from "../model/policy-data";

interface Props {
  slug: PolicySlug;
}

function PolicyBlockView({ block }: { block: PolicyBlock }) {
  if (block.type === "paragraph") {
    return (
      <p className="text-body-medium whitespace-pre-line text-zinc-600">
        {block.text}
      </p>
    );
  }

  if (block.type === "list") {
    const ListTag = block.ordered ? "ol" : "ul";

    return (
      <ListTag
        className={
          block.ordered
            ? "flex list-decimal flex-col gap-4 pl-5"
            : "flex list-disc flex-col gap-4 pl-5"
        }
      >
        {block.items.map((item) => (
          <li
            key={item.text}
            className="text-body-medium pl-1 text-zinc-600 marker:text-zinc-400"
          >
            {item.text}
            {item.children && (
              <ul className="mt-4 flex list-disc flex-col gap-4 pl-4">
                {item.children.map((child) => (
                  <li
                    key={child}
                    className="text-body-medium pl-1 text-zinc-600 marker:text-zinc-400"
                  >
                    {child}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ListTag>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg ring-1 ring-zinc-200">
      <table className="text-body-small w-full border-collapse text-left">
        <thead>
          <tr className="bg-zinc-50">
            {block.table.headers.map((header) => (
              <th
                key={header}
                className="border-b border-zinc-200 px-4 py-3 font-semibold text-zinc-900"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.table.rows.map((row) => (
            <tr key={row[0]} className="border-b border-zinc-100 last:border-0">
              {row.map((cell, cellIndex) => (
                <td
                  key={cell + cellIndex}
                  className="px-4 py-3 align-top text-zinc-600"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PolicyContent({ slug }: Props) {
  const policy = getPolicy(slug);
  const [versionIndex, setVersionIndex] = useState(0);
  const version = policy.versions[versionIndex];

  return (
    <div className="flex flex-1 flex-col gap-12 px-12 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-heading-small text-zinc-900">{policy.label}</h1>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button type="button" variant="outline" size="sm" />}
          >
            시행일자 {version.effectiveDate}
            <ChevronDownIcon className="size-4" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            {policy.versions.map((item, index) => (
              <DropdownMenuItem
                key={item.effectiveDate}
                onClick={() => setVersionIndex(index)}
              >
                시행일자 {item.effectiveDate}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {version.intro && (
        <p className="text-body-medium whitespace-pre-line text-zinc-600">
          {version.intro}
        </p>
      )}

      {version.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-6">
          <h2 className="text-body-large-bold text-zinc-900">
            {section.heading}
          </h2>

          {section.blocks.map((block, index) => (
            <PolicyBlockView key={index} block={block} />
          ))}
        </section>
      ))}
    </div>
  );
}
