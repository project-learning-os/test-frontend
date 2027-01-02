import { IconCalendar, IconChartLine, IconCompass, IconLayoutDashboard, IconSearch } from '@tabler/icons-react';
import { Link, NavLink } from 'react-router';
import { Button } from '@/components/ui/button';
import { AvatarMenu } from './AvatarMenu';
import { Notifications } from './Notifications';

const LINKS = [
  { to: '/', label: 'Workspace', Icon: IconLayoutDashboard },
  { to: '/progress', label: 'Progress', Icon: IconChartLine },
  { to: '/calendar', label: 'Calendar', Icon: IconCalendar },
  { to: '/search', label: 'Search', Icon: IconSearch },
  { to: '/discover', label: 'Discover', Icon: IconCompass },
];

export function TopBar() {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-10">
      <Link to="/" className="pointer-events-auto absolute top-3 left-4 flex items-center gap-2 font-heading font-semibold">
        <span className="neu-raised size-9 rounded-xl" aria-hidden />
        <span className="max-sm:sr-only">Learning OS</span>
      </Link>
      <nav aria-label="Main" className="pointer-events-auto absolute top-16 left-1/2 flex -translate-x-1/2 gap-1 rounded-full border bg-card p-1 shadow-md sm:top-3">
        {LINKS.map(({ to, label, Icon }) => (
          <Button key={to} asChild size="icon-sm" variant="ghost" className="aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
            <NavLink to={to} end aria-label={label} title={label}>
              <Icon />
            </NavLink>
          </Button>
        ))}
      </nav>
      <div className="pointer-events-auto absolute top-3 right-4 flex items-center gap-2">
        <Notifications />
        <AvatarMenu />
      </div>
    </header>
  );
}
