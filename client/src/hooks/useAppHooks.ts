import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAppStateContext } from '../context/AppStateContext';
import { useAuthContext } from '../context/AuthContext';
import { calculateCartSummary } from '../../services/tastyService';

export function useAuth() {
  return useAuthContext();
}

export function useAppState() {
  return useAppStateContext();
}

export function useCartSummary() {
  const { cart, fulfillment, appliedPromo } = useAppStateContext();
  return useMemo(
    () => calculateCartSummary(cart, fulfillment, appliedPromo),
    [cart, fulfillment, appliedPromo]
  );
}

export function useAsyncResource<T>(loader: () => Promise<T>, deps: readonly unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => {
    setNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    loader()
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load data.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  return { data, loading, error, reload };
}
