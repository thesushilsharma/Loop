"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, useContext } from "react";

import { cn } from "@/lib/utils";

const toggleGroupItemVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap select-none outline-none transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 active:scale-[0.97] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "text-muted-foreground hover:text-foreground data-[pressed]:bg-background data-[pressed]:text-foreground data-[pressed]:shadow-xs",
        outline:
          "border border-border/80 bg-muted/35 text-muted-foreground hover:border-border hover:bg-muted/70 hover:text-foreground data-[pressed]:border-primary/45 data-[pressed]:bg-primary/10 data-[pressed]:text-primary data-[pressed]:ring-1 data-[pressed]:ring-primary/15 data-[pressed]:shadow-2xs",
        plain: "",
      },
      size: {
        xs: "px-2.5 py-1 text-xs",
        sm: "px-3 py-1 text-xs",
        default: "px-3.5 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  },
);

type ToggleGroupContextValue = VariantProps<typeof toggleGroupItemVariants>;

const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  variant: "default",
  size: "sm",
});

function ToggleGroup<Value extends string = string>({
  className,
  variant = "default",
  size = "sm",
  children,
  ...props
}: ToggleGroupPrimitive.Props<Value> &
  VariantProps<typeof toggleGroupItemVariants>) {
  return (
    <ToggleGroupContext.Provider value={{ variant, size }}>
      <ToggleGroupPrimitive
        data-slot="toggle-group"
        data-variant={variant}
        data-size={size}
        className={cn("flex items-center gap-1.5", className)}
        {...props}
      >
        {children}
      </ToggleGroupPrimitive>
    </ToggleGroupContext.Provider>
  );
}

function ToggleGroupItem<Value extends string = string>({
  className,
  variant,
  size,
  children,
  ...props
}: TogglePrimitive.Props<Value> &
  VariantProps<typeof toggleGroupItemVariants>) {
  const context = useContext(ToggleGroupContext);

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      className={cn(
        toggleGroupItemVariants({
          variant: variant ?? context.variant,
          size: size ?? context.size,
        }),
        className,
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  );
}

export { ToggleGroup, ToggleGroupItem, toggleGroupItemVariants };
