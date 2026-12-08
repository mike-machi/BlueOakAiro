import * as React from "react";
import { cn } from "../../lib/utils";
export const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    className={cn("admin-input admin-select", className)}
    ref={ref}
    {...props}
  >
    {children}
  </select>
));
NativeSelect.displayName = "NativeSelect";
