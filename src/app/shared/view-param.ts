import { Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';

export interface ViewParam<T extends string> {
  /** The view shown: `?vista=` when it names one, otherwise the first. */
  current: Signal<T>;
  set(view: T): void;
}

/**
 * The view of a page split into parts (e.g. Charts: progress, power, distribution), kept in
 * `?vista=` so it survives a reload and can be linked. `views` may be computed (e.g. a
 * signal). Call in an injection context.
 */
export function viewParam<T extends string>(
  views: readonly T[] | (() => readonly T[]),
): ViewParam<T> {
  const list = typeof views === 'function' ? views : () => views;
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const param = toSignal(route.queryParamMap.pipe(map((q) => q.get('vista'))));
  const current = computed(() => {
    const value = param() as T | null;
    const ids = list();
    return value && ids.includes(value) ? value : ids[0];
  });
  return {
    current,
    set(view: T) {
      void router.navigate([], {
        relativeTo: route,
        queryParams: { vista: view === list()[0] ? null : view },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    },
  };
}
