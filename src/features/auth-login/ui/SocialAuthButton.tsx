import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { ComponentProps } from "react";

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
    >
    </Button>
  );
};
