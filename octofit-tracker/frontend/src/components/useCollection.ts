import { useEffect, useState } from 'react';

export function useCollection<T>(load: () => Promise<Record<string, T[]>>, collection: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setItems([]);
    setLoading(true);
    setError(null);
    void load()
      .then((response) => {
        const collectionItems = response[collection];
        if (!Array.isArray(collectionItems)) {
          throw new Error(`Response did not include ${collection}`);
        }
        if (active) {
          setItems(collectionItems);
          setLoading(false);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : String(requestError));
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [collection, load]);

  return { items, loading, error };
}
