import type { ComponentProps } from "react";
import { ROLE_LABELS, type GuestRole } from "@/lib/lists/rules";

interface RoleSelectProps extends Omit<ComponentProps<"select">, "onChange" | "value"> {
  value: GuestRole;
  onChange: (role: GuestRole) => void;
}

export default function RoleSelect({ value, onChange, ...props }: RoleSelectProps) {
  return (
    <select
      {...props}
      value={value}
      onChange={(event) => onChange(event.target.value as GuestRole)}
      className="border-input bg-card focus-visible:ring-ring/50 h-11 rounded-md border px-2 text-base outline-none focus-visible:ring-3 md:h-10 md:text-sm"
    >
      <option value="EDITOR">{ROLE_LABELS.EDITOR}</option>
      <option value="VIEWER">{ROLE_LABELS.VIEWER}</option>
    </select>
  );
}
