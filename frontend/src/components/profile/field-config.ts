export interface FieldConfig {
  name: string;
  label: string;
  type: "text" | "number" | "textarea" | "tags" | "select" | "date" | "url";
  placeholder?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
}
