import { Separator } from "@/shared/ui/separator";

import type { PolicySlug } from "../model/policy-data";

import { PolicyContent } from "./policy-content";
import { PolicySidebar } from "./policy-sidebar";

interface Props {
  slug: PolicySlug;
}

export function PolicyPage({ slug }: Props) {
  return (
    <div className="flex w-full flex-1">
      <PolicySidebar activeSlug={slug} />
      <Separator orientation="vertical" className="-mb-20" />
      <PolicyContent slug={slug} />
    </div>
  );
}
