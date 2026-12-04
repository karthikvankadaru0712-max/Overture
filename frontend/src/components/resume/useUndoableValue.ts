import { useState, useCallback } from "react";

export function useUndoableValue<T>(initial: T) {
  const [value, setValue] = useState(initial);
  const [previous, setPrevious] = useState<T | null>(null);

  const apply = useCallback(
    (next: T) => {
      setPrevious(value);
      setValue(next);
    },
    [value]
  );

  const undo = useCallback(() => {
    if (previous !== null) {
      setValue(previous);
      setPrevious(null);
    }
  }, [previous]);

  return { value, setValue, apply, undo, canUndo: previous !== null };
}
