import { useForm } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { FieldConfig } from "./field-config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export default function DynamicResourceForm({
  fields,
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  fields: FieldConfig[];
  defaultValues?: Row;
  onSubmit: (values: Row) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Row>({
    defaultValues: fields.reduce((acc, f) => {
      const raw = defaultValues?.[f.name];
      acc[f.name] = f.type === "tags" && Array.isArray(raw) ? raw.join(", ") : raw ?? "";
      return acc;
    }, {} as Row),
  });

  async function handle(values: Row) {
    const transformed: Row = { ...values };
    for (const f of fields) {
      if (f.type === "tags") {
        transformed[f.name] = String(values[f.name] || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      if (f.type === "number") {
        transformed[f.name] = values[f.name] === "" ? null : Number(values[f.name]);
      }
      if (typeof transformed[f.name] === "string" && transformed[f.name] === "") {
        transformed[f.name] = null;
      }
    }
    await onSubmit(transformed);
  }

  return (
    <form onSubmit={handleSubmit(handle)} className="space-y-4" noValidate>
      {fields.map((f) => (
        <FormField key={f.name} label={f.label} htmlFor={f.name} error={errors[f.name]?.message as string} hint={f.hint}>
          {f.type === "textarea" ? (
            <Textarea id={f.name} rows={3} placeholder={f.placeholder} {...register(f.name, { required: f.required && "Required" })} />
          ) : f.type === "select" ? (
            <Select id={f.name} {...register(f.name, { required: f.required && "Required" })}>
              <option value="">Select…</option>
              {f.options?.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          ) : (
            <Input
              id={f.name}
              type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "url" ? "url" : "text"}
              step={f.type === "number" ? "0.1" : undefined}
              placeholder={f.placeholder}
              {...register(f.name, { required: f.required && "Required" })}
            />
          )}
        </FormField>
      ))}

      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : submitLabel}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
