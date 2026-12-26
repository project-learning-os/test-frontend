import { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useAutoHeight } from './useAutoHeight';

const LOGO_SRC: string | null = null;

export function AuthLayout() {
  const { pathname, key } = useLocation();
  const [introKey] = useState(key);
  const { ref, height } = useAutoHeight();

  return (
    <main data-intro={key === introKey || undefined} className="flex min-h-screen items-center justify-center bg-background px-6 py-12 font-sans">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex items-center gap-3 px-1">
          <div className="neu-raised flex size-10 items-center justify-center rounded-xl">
            {LOGO_SRC && <img src={LOGO_SRC} alt="" className="size-6" />}
          </div>
          <span className="font-heading font-semibold">Learning OS</span>
        </div>
        <section className="neu-card rounded-2xl">
          <div className="auth-resize overflow-hidden rounded-2xl" style={{ height }}>
            <div ref={ref} className="p-6 sm:p-8">
              <div key={pathname} className="page">
                <Outlet />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
