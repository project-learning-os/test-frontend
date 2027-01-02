import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Greeting } from './Greeting';
import { InkLayer } from './InkLayer';
import { StickyNote } from './StickyNote';
import { Toolbar } from './Toolbar';
import { DEFAULT_SIZE } from './ink';
import type { Tool } from './useInk';
import { useNotes } from './useNotes';
import './desk.css';

function Desk({ userId, name }: { userId: number; name: string }) {
  const [tool, setTool] = useState<Tool>('pen');
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [color, setColor] = useState('currentColor');
  const { notes, failed, full, add, edit, remove } = useNotes(userId);

  return (
    <main className="relative h-svh w-full overflow-hidden bg-warm-canvas bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_18%,transparent)_1.2px,transparent_1.2px)] bg-size-[22px_22px] bg-top">
      <Greeting userId={userId} name={name} />
      <InkLayer userId={userId} tool={tool} size={size} color={color} />
      {notes.map((note) => (
        <StickyNote key={note.id} note={note} onEdit={edit} onRemove={remove} />
      ))}
      {failed && (
        <p role="alert" className="absolute inset-x-0 top-10 text-center text-sm text-destructive">
          Your notes can’t be saved in this browser.
        </p>
      )}
      <Toolbar tool={tool} size={size} color={color} notesFull={full} onTool={setTool} onSize={setSize} onColor={setColor} onNote={add} />
    </main>
  );
}

export default function DeskPage() {
  const { user } = useAuth();
  return user ? <Desk key={user.id} userId={user.id} name={user.nickname} /> : null;
}
