import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 text-sm font-medium tracking-[-0.008em] whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] motion-safe:active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border border-[#18171c] bg-[#18171c] text-[#faf9fb] shadow-[inset_0_1px_0_oklch(1_0_0/0.14),0_1px_2px_oklch(0.15_0.02_315/0.14)] hover:border-[#28262e] hover:bg-[#28262e] hover:text-white active:border-[#111014] active:bg-[#111014] active:shadow-[inset_0_1px_2px_oklch(0_0_0/0.35)] dark:border-white/[0.88] dark:bg-[#f3f1f7] dark:text-[#141318] dark:shadow-[inset_0_1px_0_#ffffff,0_1px_2px_oklch(0_0_0/0.36)] dark:hover:border-white dark:hover:bg-white dark:hover:text-[#0e0d11] dark:active:border-[#e5e1ec] dark:active:bg-[#e5e1ec]",
        destructive:
          "border border-destructive/20 bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:outline-destructive dark:bg-destructive/80",
        outline:
          "border border-[oklch(0.208_0.014_315/0.14)] bg-[#ffffff] text-[var(--ink-primary)] shadow-[0_1px_1.5px_oklch(0.20_0.025_315/0.035)] hover:border-[oklch(0.208_0.014_315/0.24)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] active:bg-[#ece8f0] active:shadow-[inset_0_1px_1.5px_oklch(0.20_0.025_315/0.08)] dark:border-[oklch(0.955_0.008_315/0.14)] dark:bg-[#18171e] dark:text-[var(--ink-primary)] dark:shadow-[inset_0_1px_0_oklch(1_0_0/0.04),0_1px_2px_oklch(0_0_0/0.28)] dark:hover:border-[oklch(0.955_0.008_315/0.24)] dark:hover:bg-[#22202a] dark:hover:text-[var(--ink-primary)] dark:active:bg-[#141319]",
        secondary:
          "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[#ece8f0] active:bg-[#e4e0ec] dark:border-[var(--border-subtle)] dark:bg-[#1c1a23] dark:text-[var(--ink-primary)] dark:hover:border-[var(--border-strong)] dark:hover:bg-[#25222d] dark:active:bg-[#18171e]",
        ghost:
          "border border-transparent bg-transparent text-[var(--ink-secondary)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] active:bg-[#ece8f0] dark:text-[var(--ink-secondary)] dark:hover:border-[var(--border-subtle)] dark:hover:bg-[#22202a] dark:hover:text-[var(--ink-primary)] dark:active:bg-[#18171e]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3.5",
        xs: "h-6 gap-1 px-2.5 text-xs has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 text-[13px] has-[>svg]:px-2.5",
        lg: "h-10 px-6 has-[>svg]:px-4.5",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
      shape: {
        default: "rounded-full",
        soft: "rounded-[8px]",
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
