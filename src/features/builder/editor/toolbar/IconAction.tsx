import type { ComponentProps } from "react";
import { Button } from "@/components/Button";

export function IconAction({ label, ...props }: { label: string } & ComponentProps<typeof Button>) {
  return <Button variant="ghost" aria-label={label} title={label} {...props} />;
}
