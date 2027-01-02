import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { TopBar } from './TopBar';
import '../desk/desk.css';

export function HomeLayout() {
  return (
    <div className="relative min-h-svh bg-warm-canvas">
      <TopBar />
      <Suspense>
        <Outlet />
      </Suspense>
    </div>
  );
}
