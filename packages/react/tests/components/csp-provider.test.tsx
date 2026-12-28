import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CSPProvider as RootCSPProvider } from '../../src';
import { CSPProvider } from '../../src/components/csp-provider';
import { ScrollArea } from '../../src/components/scroll-area';

function scrollArea() {
  return (
    <ScrollArea.Root>
      <ScrollArea.Viewport>Long content</ScrollArea.Viewport>
    </ScrollArea.Root>
  );
}

describe('CSPProvider', () => {
  it('exposes the same provider from the package root and subpath', () => {
    expect(RootCSPProvider).toBe(CSPProvider);
  });

  it('passes the request nonce to Base UI style elements', () => {
    const isolatedDocument = document.implementation.createHTMLDocument('CSP');
    const container = isolatedDocument.body.appendChild(isolatedDocument.createElement('div'));
    render(<CSPProvider nonce="test-nonce">{scrollArea()}</CSPProvider>, { container });
    const style = [...isolatedDocument.querySelectorAll('style')].find((element) =>
      element.textContent?.includes('.base-ui-disable-scrollbar'),
    );
    expect(style?.nonce).toBe('test-nonce');
  });

  it('allows disabling Base UI generated style elements', () => {
    const markup = renderToString(<CSPProvider disableStyleElements>{scrollArea()}</CSPProvider>);
    expect(markup).not.toContain('<style');
    expect(markup).toContain('Long content');
  });
});
