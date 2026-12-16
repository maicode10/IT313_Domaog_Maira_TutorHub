import { useEffect, useState } from 'react';

import { useFilterStore } from '@/store/useFilterStore';
import { useProfileStore } from '@/store/useProfileStore';

// True once both persisted stores have loaded from AsyncStorage,
// so the screen never flashes the default filter first.
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState(
    useFilterStore.persist.hasHydrated() && useProfileStore.persist.hasHydrated(),
  );

  useEffect(() => {
    const check = () =>
      setHydrated(useFilterStore.persist.hasHydrated() && useProfileStore.persist.hasHydrated());
    const unsubFilter = useFilterStore.persist.onFinishHydration(check);
    const unsubProfile = useProfileStore.persist.onFinishHydration(check);
    check();
    return () => {
      unsubFilter();
      unsubProfile();
    };
  }, []);

  return hydrated;
}
