import { act, render } from '@testing-library/react';
import { createMemoryHistory, RouterProvider, type RouterHistory } from '@tanstack/react-router';

import { createDocsRouter } from '../router';

export async function renderDocs(initialEntries: string[] = ['/']) {
  const history: RouterHistory = createMemoryHistory({ initialEntries });
  const router = createDocsRouter(history);

  await router.load();

  let view!: ReturnType<typeof render>;
  await act(async () => {
    view = render(<RouterProvider router={router} />);
  });

  return { history, router, ...view };
}
