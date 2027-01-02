import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IconSearch } from '@tabler/icons-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { AvatarMenu } from './AvatarMenu';
import { Notifications } from './Notifications';

const LINKS = [
  { to: '/', label: 'Workspace' },
  { to: '/progress', label: 'Progress' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/discover', label: 'Discover' },
];

export function TopBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searching, setSearching] = useState(false);
  const [bubble, setBubble] = useState({ x: 0, width: 0 });
  const nav = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const current = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
      setBubble(current ? { x: current.offsetLeft, width: current.offsetWidth } : { x: 0, width: 0 });
    };
    measure();
    // Link widths change when the web font arrives or the window is resized.
    document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [pathname, searching]);

  useEffect(() => {
    if (searching) input.current?.focus({ preventScroll: true });
  }, [searching]);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-10">
      <Link to="/" className="pointer-events-auto absolute top-3 left-4 flex items-center gap-2 font-heading font-semibold">
        <span className="neu-raised size-9 rounded-xl" aria-hidden />
        <span className="max-sm:sr-only">Learning OS</span>
      </Link>
      <nav ref={nav} aria-label="Main" className="dock pointer-events-auto absolute top-16 left-1/2 flex -translate-x-1/2 items-center whitespace-nowrap md:top-3">
        <span aria-hidden className={`absolute left-0 h-9 rounded-full bg-foreground/8 ${searching ? 'max-sm:hidden' : ''}`} style={{ translate: `${bubble.x}px`, width: bubble.width }} />
        {LINKS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end
            onClick={() => setSearching(false)}
            className={`press relative flex h-9 items-center rounded-full px-2 text-sm text-muted-foreground hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground sm:px-3.5 ${searching ? 'max-sm:hidden' : ''}`}
          >
            {label}
          </NavLink>
        ))}
        <form
          role="search"
          className="relative flex items-center"
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/search');
          }}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && !input.current?.value && setSearching(false)}
          onKeyDown={(e) => e.key === 'Escape' && setSearching(false)}
        >
          <button type="button" aria-label="Search" title="Search" aria-expanded={searching} className="press grid size-9 place-items-center rounded-full text-muted-foreground hover:text-foreground" onClick={() => setSearching(!searching)}>
            <IconSearch className="size-[18px]" stroke={1.7} />
          </button>
          <div inert={!searching} className={`grow overflow-hidden ${searching ? 'opacity-100' : 'opacity-0'}`} style={{ width: searching ? '13rem' : 0 }}>
            <input ref={input} type="search" aria-label="Search" placeholder="Search" className="h-9 w-full border-b border-foreground/20 bg-transparent px-1 text-sm outline-none focus:border-ring" />
          </div>
        </form>
      </nav>
      <div className="pointer-events-auto absolute top-3 right-4 flex items-center gap-2">
        <Notifications />
        <AvatarMenu />
      </div>
    </header>
  );
}
