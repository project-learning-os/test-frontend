import { Suspense } from 'react';
import { Outlet, useMatch } from 'react-router';
import { TopBar } from './TopBar';
import '../desk/desk.css';

export function HomeLayout() {
  const editing = useMatch('/notebooks/:id');

  return (
    <div className="relative min-h-svh bg-warm-canvas">
      {!editing && <TopBar />}
      <Suspense>
        <Outlet />
      </Suspense>
    </div>
  );
}
