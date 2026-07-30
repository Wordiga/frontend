import { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export const SocialAuthButton = ({
  className,
  size = "lg",
  ...props
}: ComponentProps<typeof Button>) => {
  return (
    <Button
      size={size}
      className={cn("relative w-full", className)}
      {...props}
    ></Button>
  );
};
