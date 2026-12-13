"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type FieldValues } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import type { CommandResult } from "@/shared/command/command";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "number";
  options?: { value: string; label: string }[];
};

type Props = {
  title: string;
  trigger: string;
  variant?: "default" | "outline";
  schema: z.ZodType<unknown, FieldValues>;
  fields: Field[];
  values: FieldValues;
  action: (values: unknown) => Promise<CommandResult>;
};

export function FormDialog({ title, trigger, variant = "outline", ...form }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant={variant} size="sm" />}>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {/* Form dipasang ulang tiap dibuka, jadi selalu mulai dari data terbaru. */}
        <Form {...form} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function Form({
  schema,
  fields,
  values,
  action,
  onSaved,
}: Pick<Props, "schema" | "fields" | "values" | "action"> & { onSaved: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    // raw: server menerima isian mentah dan memvalidasinya sendiri.
    resolver: zodResolver(schema, undefined, { raw: true }),
    defaultValues: values,
  });

  const submit = handleSubmit(async (input) => {
    const result = await action(input);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success("Tersimpan");
    onSaved();
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      {fields.map((field) => {
        const error = errors[field.name]?.message;
        return (
          <div key={field.name} className="flex flex-col gap-1.5">
            <Label htmlFor={field.name}>{field.label}</Label>
            {field.options ? (
              <select
                id={field.name}
                className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
                {...register(field.name)}
              >
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                id={field.name}
                type={field.type ?? "text"}
                autoComplete={field.type === "password" ? "new-password" : "off"}
                aria-invalid={Boolean(error)}
                {...register(field.name)}
              />
            )}
            {typeof error === "string" && <p className="text-sm text-destructive">{error}</p>}
          </div>
        );
      })}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Menyimpan..." : "Simpan"}
      </Button>
    </form>
  );
}
