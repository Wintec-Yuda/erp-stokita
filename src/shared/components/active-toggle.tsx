"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import type { CommandResult } from "@/shared/command/command";
import { Button } from "@/shared/components/ui/button";

type Props = {
  id: string;
  isActive: boolean;
  action: (input: unknown) => Promise<CommandResult>;
};

export function ActiveToggle({ id, isActive, action }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await action({ id, isActive: !isActive });
          if (!result.ok) toast.error(result.message);
        })
      }
    >
      {isActive ? "Nonaktifkan" : "Aktifkan"}
    </Button>
  );
}

export function StatusLabel({ isActive }: { isActive: boolean }) {
  return isActive ? "Aktif" : <span className="text-muted-foreground">Nonaktif</span>;
}
