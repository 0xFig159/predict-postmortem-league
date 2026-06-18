import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "~/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-[transform,background-color,border-color,color,box-shadow] duration-180 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border border-[color-mix(in_oklab,var(--lagoon-deep)_34%,var(--line))] bg-[color-mix(in_oklab,var(--lagoon)_22%,var(--surface-strong))] text-[var(--sea-ink)] hover:translate-y-[-1px] hover:bg-[color-mix(in_oklab,var(--lagoon)_30%,var(--surface-strong))]",
        destructive:
          "border border-[rgba(196,71,71,0.28)] bg-[rgba(196,71,71,0.1)] text-[#9f3030] hover:translate-y-[-1px]",
        outline:
          "border border-[var(--line)] bg-[color-mix(in_oklab,var(--surface-strong)_74%,transparent)] text-[var(--sea-ink-soft)] hover:translate-y-[-1px]",
        secondary:
          "border border-[var(--line)] bg-[var(--chip-bg)] text-[var(--sea-ink)] hover:translate-y-[-1px]",
        ghost:
          "text-[var(--sea-ink-soft)] hover:bg-[color-mix(in_oklab,var(--lagoon)_8%,transparent)] hover:text-[var(--sea-ink)]",
        link: "text-[var(--lagoon-deep)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = "Button"

export { Button, buttonVariants }
