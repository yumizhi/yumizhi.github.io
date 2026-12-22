import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border border-black/[0.18] bg-[#1a181e] text-[#faf9fb] shadow-[0_1px_2px_oklch(0.15_0.02_315/0.14)] hover:bg-[#2c2833] hover:text-white active:bg-[#141218] dark:border-white/[0.16] dark:bg-[#f2eff6] dark:text-[#16141a] dark:shadow-[0_1px_2px_oklch(0_0_0/0.30)] dark:hover:bg-white dark:hover:text-[#121016] dark:active:bg-[#e6e2ec]",
        destructive:
          "border border-destructive/20 bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:outline-destructive dark:bg-destructive/80",
        outline:
          "border border-black/[0.12] bg-[#ffffff] text-foreground shadow-[0_1px_1.5px_oklch(0.20_0.025_315/0.04)] hover:border-black/[0.20] hover:bg-[#f4f2f7] active:bg-[#ece9f1] dark:border-white/[0.11] dark:bg-[#1c1a23] dark:text-foreground dark:shadow-[0_1px_2px_oklch(0_0_0/0.28)] dark:hover:border-white/[0.19] dark:hover:bg-[#25222d] dark:active:bg-[#18161e]",
        secondary:
          "border border-black/[0.08] bg-[#f3f1f6] text-foreground hover:border-black/[0.14] hover:bg-[#eae6f0] active:bg-[#e2dde9] dark:border-white/[0.09] dark:bg-[#23212a] dark:text-foreground dark:hover:border-white/[0.16] dark:hover:bg-[#2c2935] dark:active:bg-[#1f1d26]",
        ghost:
          "border border-transparent bg-transparent text-foreground hover:bg-[#f4f2f7] active:bg-[#eae6f0] dark:hover:bg-[#23212a] dark:active:bg-[#2c2935]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3.5",
        xs: "h-6 gap-1 px-2.5 text-xs has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3.5 text-[13px] has-[>svg]:px-3",
        lg: "h-10 px-6 has-[>svg]:px-4.5",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
      shape: {
        default: "rounded-full",
        soft: "rounded-lg",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  shape = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      className={cn(buttonVariants({ variant, size, shape, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
