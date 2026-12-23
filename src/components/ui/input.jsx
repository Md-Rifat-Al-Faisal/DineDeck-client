import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";
import { UI } from "@/lib/ui-theme";

function Input({ className, type, ...props }) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(UI.input.base, className)}
      {...props}
    />
  );
}

export { Input };
