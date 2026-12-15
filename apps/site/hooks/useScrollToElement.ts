'use client';

import { use, useEffect } from 'react';

import { NavigationStateContext } from '#site/providers/navigationStateProvider';

import type { RefObject } from 'react';

import useScroll from './useScroll';

const useScrollToElement = <T extends HTMLElement>(
  id: string,
  ref: RefObject<T | null>,
  debounceTime = 300
) => {
  const navigationState = use(NavigationStateContext);

  // Restore scroll position on mount
  useEffect(() => {
    if (!ref.current) {
      return;
    }

    // Restore scroll position if saved state exists
    const savedState = navigationState[id];

    if (savedState && savedState.y !== ref.current.scrollTop) {
      ref.current.scroll({ top: savedState.y, behavior: 'auto' });
    } else if (!savedState) {
      // On fresh load (no saved state), scroll the active item into view
      const active = ref.current.querySelector('[class*="active"]');

      if (active) {
        active.scrollIntoView({ block: 'nearest' });
      }
    }
    // navigationState is intentionally excluded
    // it's a stable object reference that doesn't need to trigger re-runs
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [id, ref]);

  // Save scroll position on scroll
  const handleScroll = (position: { x: number; y: number }) => {
    // Save the current scroll position in the navigation state
    const state = navigationState as Record<string, { x: number; y: number }>;
    state[id] = position;
  };

  // Use the useScroll hook to handle scroll events with debouncing
  useScroll(ref, { debounceTime, onScroll: handleScroll });
};

export default useScrollToElement;
