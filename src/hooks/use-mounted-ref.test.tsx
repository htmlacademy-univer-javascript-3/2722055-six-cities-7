import { renderHook } from '@testing-library/react';
import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { useMountedRef } from './use-mounted-ref';

type HookWrapperProps = {
  children?: ReactNode;
};

function StrictModeWrapper({ children }: HookWrapperProps) {
  return <StrictMode>{children}</StrictMode>;
}

describe('Хук состояния монтирования', () => {
  it('Возвращает признак монтирования и сохраняет ссылку при повторном рендере', () => {
    const { result, rerender } = renderHook(() => useMountedRef());
    const reference = result.current;
    expect(reference.current).toBe(true);
    rerender();
    expect(result.current).toBe(reference);
    expect(result.current.current).toBe(true);
  });

  it('Сбрасывает признак при размонтировании', () => {
    const { result, unmount } = renderHook(() => useMountedRef());
    const reference = result.current;
    unmount();
    expect(reference.current).toBe(false);
  });

  it('Корректно обрабатывает повторный запуск эффектов в StrictMode', () => {
    const { result, unmount } = renderHook(() => useMountedRef(), { wrapper: StrictModeWrapper });
    expect(result.current.current).toBe(true);
    unmount();
    expect(result.current.current).toBe(false);
  });
});
