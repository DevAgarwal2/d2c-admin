import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm font-semibold tracking-[0.01em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-brass/70 focus-visible:ring-offset-2 focus-visible:ring-offset-cream aria-invalid:ring-destructive/20",
  {
    variants: {
      variant: {
        default: "bg-ink text-cream hover:bg-terracotta",
        destructive:
          "bg-terracotta text-cream hover:bg-terracotta-deep focus-visible:ring-terracotta/40",
        outline:
          "border border-ink/20 bg-transparent text-ink hover:bg-sand hover:border-ink/40",
        secondary:
          "bg-sand text-ink hover:bg-sand-soft",
        ghost:
          "text-ink/75 hover:bg-sand/60 hover:text-ink",
        link: "text-terracotta underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3",
        sm: "h-9 rounded-[2px] gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-11 rounded-[2px] px-6 has-[>svg]:px-4",
        icon: "size-10",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
