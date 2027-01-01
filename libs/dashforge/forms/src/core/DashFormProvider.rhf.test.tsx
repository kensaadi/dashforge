import { useContext, type ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DashFormContext } from '@dashforge/ui-core';
import { useDashFieldMeta } from '../hooks/useDashFieldMeta';
import { DashFormProvider } from './DashFormProvider';
import { useDashFormContext } from './useDashFormContext';

const defaults = { country: 'CH', countryName: '', account: { current: '' } };

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <DashFormProvider defaultValues={defaults}>{children}</DashFormProvider>
  );
}

function setup(name: string) {
  return renderHook(
    () => {
      const { rhf } = useDashFormContext<typeof defaults>();
      const bridge = useContext(DashFormContext)!;
      bridge.register!(name);
      return { rhf, bridge, meta: useDashFieldMeta(name) };
    },
    { wrapper: Wrapper }
  ).result;
}

describe('direct React Hook Form writes', () => {
  it('updates the field without a dirty change and on successive dirty writes', () => {
    const result = setup('country');
    const { rhf, bridge } = result.current;
    const unrelated = vi.fn();
    const stop = bridge.subscribeField('countryName', unrelated);

    act(() => rhf.setValue('country', 'IT'));
    expect(result.current.meta.value).toBe('IT');
    expect(result.current.meta.dirty).toBe(false);

    act(() => rhf.setValue('country', 'FR', { shouldDirty: true }));
    expect(result.current.meta.dirty).toBe(true);
    act(() => rhf.setValue('country', 'DE', { shouldDirty: true }));
    expect(result.current.meta.value).toBe('DE');
    expect(unrelated).not.toHaveBeenCalled();
    stop();
  });

  it('detects a newly dirty field after another field was edited', () => {
    const result = setup('country');
    const { rhf } = result.current;
    act(() => rhf.setValue('countryName', 'Svizzera', { shouldDirty: true }));
    act(() => rhf.setValue('country', 'IT', { shouldDirty: true }));
    expect(result.current.meta.value).toBe('IT');
    expect(result.current.meta.dirty).toBe(true);

    act(() => rhf.reset());
    expect(result.current.meta.value).toBe('CH');
    expect(result.current.meta.dirty).toBe(false);
  });

  it('notifies a touched field of a direct server error', () => {
    const result = setup('country');
    const { rhf } = result.current;
    act(() => rhf.setValue('country', 'IT', { shouldTouch: true }));
    expect(result.current.meta.touched).toBe(true);
    act(() => rhf.setError('country', { type: 'server', message: 'Invalid' }));
    expect(result.current.meta.error?.message).toBe('Invalid');
  });

  it('exposes a server error on submit even without a blur', async () => {
    const result = setup('country');
    const { rhf } = result.current;
    await act(async () => {
      await rhf.handleSubmit(() => {
        rhf.setError('country', { type: 'server', message: 'Invalid' });
      })();
    });
    expect(result.current.meta.error?.message).toBe('Invalid');
    expect(result.current.meta.touched).toBe(false);
    expect(result.current.meta.allowAutoError).toBe(true);
  });

  it('shows, replaces and clears a server error at the subscribed path', () => {
    const result = setup('account.current');
    const { rhf, bridge } = result.current;
    const unrelated = vi.fn();
    const stop = bridge.subscribeField('country', unrelated);
    act(() => rhf.setValue('account.current', 'sample', { shouldTouch: true }));
    expect(result.current.meta.touched).toBe(true);

    act(() =>
      rhf.setError('account.current', { type: 'server', message: 'Invalid' })
    );
    expect(result.current.meta.error?.message).toBe('Invalid');
    act(() =>
      rhf.setError('account.current', { type: 'server', message: 'Expired' })
    );
    expect(result.current.meta.error?.message).toBe('Expired');
    act(() => rhf.clearErrors('account.current'));
    expect(result.current.meta.error).toBeNull();
    expect(unrelated).not.toHaveBeenCalled();
    stop();
  });
});
