import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding whitespace-nowrap transition-all transition-transform outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] disabled:pointer-events-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not(.color-keep)_*]:fill-current",
  {
    variants: {
      variant: {
        primary:
          "bg-zinc-950 !font-[500] hover:bg-zinc-800 disabled:bg-zinc-100 disabled:text-zinc-300 [&]:text-white",
        secondary:
          "bg-white bg-clip-border !font-[550] text-zinc-800 ring-[1.5px] ring-zinc-200 hover:bg-zinc-100 disabled:bg-white disabled:text-zinc-300",
        ghost:
          "!font-[400] text-zinc-800 hover:bg-zinc-100 disabled:text-zinc-300",
        outline:
          "border-border bg-white ring-[0.1px] ring-zinc-200 hover:bg-zinc-100 hover:text-foreground disabled:text-zinc-300",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "text-body-xsmall-bold h-[32px] gap-1 rounded-lg px-3 py-3 in-data-[slot=button-group]:rounded-lg [&_svg]:size-4",
        md: "text-body-small-bold h-[40px] min-w-[81px] gap-1 rounded-lg px-4 py-3 in-data-[slot=button-group]:rounded-lg [&_svg]:size-4.5",
        lg: "text-body-medium-bold h-[48px] min-w-[120px] gap-1.5 rounded-xl px-8 py-3 [&_svg]:size-5",
        icon: "h-[40px] w-[40px] rounded-full p-2.5 disabled:[&_svg_*]:fill-zinc-300",
        "icon-sm": "size-6 rounded-lg [&_svg]:size-4",
        "icon-md": "size-8 rounded-lg [&_svg]:size-6",
        "icon-lg": "size-10 rounded-xl [&_svg]:size-8",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

function Button({
  className,
  variant = "primary",
  size = "md",
  children,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      <span
        className="inline-flex translate-y-px items-center justify-center leading-none [&_svg]:-translate-y-px"
        style={{ gap: "inherit" }}
      >
        {children}
      </span>
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
