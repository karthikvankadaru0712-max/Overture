import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import DynamicResourceForm from "./DynamicResourceForm";
import type { FieldConfig } from "./field-config";

interface ResourceApi<TItem extends { id: string }, TInput> {
  list: () => Promise<TItem[]>;
  create: (input: TInput) => Promise<TItem>;
  update: (id: string, input: Partial<TInput>) => Promise<TItem>;
  remove: (id: string) => Promise<void>;
}

export default function CrudListSection<TItem extends { id: string }, TInput>({
  title,
  description,
  queryKey,
  api,
  fields,
  renderItem,
  emptyLabel,
}: CrudListSectionProps<TItem, TInput>) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"idle" | "adding" | string>("idle"); // string = editing item id
  const [error, setError] = useState<string | null>(null);

  const { data: items = [], isLoading } = useQuery({ queryKey: [queryKey], queryFn: api.list });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [queryKey] });

  const createMutation = useMutation({
    mutationFn: api.create,
    onSuccess: () => {
      invalidate();
      setMode("idle");
    },
    onError: (e: Error) => setError(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TInput> }) => api.update(id, input),
    onSuccess: () => {
      invalidate();
      setMode("idle");
    },
    onError: (e: Error) => setError(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: api.remove,
    onSuccess: invalidate,
    onError: (e: Error) => setError(e.message),
  });

  return (
    <section className="rounded-lg border border-hairline bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg text-ink">{title}</h2>
          <p className="mt-0.5 text-sm text-ink-500">{description}</p>
        </div>
        {mode === "idle" && (
          <Button size="sm" variant="outline" onClick={() => { setError(null); setMode("adding"); }}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
          {error}
        </p>
      )}

      {mode === "adding" && (
        <div className="mt-5 border-t border-hairline pt-5">
          <DynamicResourceForm
            fields={fields}
            submitLabel="Add"
            onCancel={() => setMode("idle")}
            onSubmit={async (values) => {
              setError(null);
              await createMutation.mutateAsync(values as TInput);
            }}
          />
        </div>
      )}

      <div className="mt-5 space-y-3">
        {isLoading && <p className="text-sm text-ink-300">Loading…</p>}
        {!isLoading && items.length === 0 && mode !== "adding" && (
          <p className="text-sm text-ink-300">{emptyLabel}</p>
        )}

        {items.map((item) =>
          mode === item.id ? (
            <div key={item.id} className="rounded border border-hairline p-4">
              <DynamicResourceForm
                fields={fields}
                defaultValues={item}
                submitLabel="Save"
                onCancel={() => setMode("idle")}
                onSubmit={async (values) => {
                  setError(null);
                  await updateMutation.mutateAsync({ id: item.id, input: values as TInput });
                }}
              />
            </div>
          ) : (
            <div key={item.id} className="flex items-start justify-between gap-4 rounded border border-hairline p-4">
              <div className="min-w-0 flex-1">{renderItem(item)}</div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  aria-label="Edit"
                  onClick={() => setMode(item.id)}
                  className="rounded p-1.5 text-ink-300 hover:bg-ink/5 hover:text-ink"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  aria-label="Delete"
                  onClick={() => deleteMutation.mutate(item.id)}
                  className="rounded p-1.5 text-ink-300 hover:bg-warn/10 hover:text-warn"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}

interface CrudListSectionProps<TItem extends { id: string }, TInput> {
  title: string;
  description: string;
  queryKey: string;
  api: ResourceApi<TItem, TInput>;
  fields: FieldConfig[];
  renderItem: (item: TItem) => React.ReactNode;
  emptyLabel: string;
}
