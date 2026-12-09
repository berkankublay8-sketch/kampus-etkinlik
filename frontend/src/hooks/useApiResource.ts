import { useEffect, useState } from "react";
import { getErrorMessage } from "../api/client";

export function useApiResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<{ load: typeof load; data?: T; error?: string }>();

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ load, data });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setResult({ load, error: getErrorMessage(error) });
      });
    return () => controller.abort();
  }, [load]);

  const current = result?.load === load ? result : undefined;
  return { data: current?.data, error: current?.error, loading: !current };
}
