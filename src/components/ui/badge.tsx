import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "~/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-[var(--chip-line)] bg-[var(--chip-bg)] text-[var(--sea-ink-soft)]",
        secondary:
          "border-[var(--chip-line)] bg-[color-mix(in_oklab,var(--lagoon)_14%,transparent)] text-[var(--sea-ink)]",
        destructive:
          "border-[rgba(196,71,71,0.3)] bg-[rgba(196,71,71,0.1)] text-[#9f3030]",
        outline: "text-[var(--sea-ink)]",
        success:
          "border-[rgba(47,106,74,0.3)] bg-[rgba(47,106,74,0.1)] text-[var(--palm)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
