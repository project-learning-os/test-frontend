import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Greeting } from './Greeting';
import { InkLayer } from './InkLayer';
import { StickyNote } from './StickyNote';
import { Toolbar } from './Toolbar';
import { DEFAULT_SIZE } from './ink';
import { useInk } from './useInk';
import type { Tool } from './useInk';
import { useNotes } from './useNotes';
import './desk.css';
import { Shelf } from '@/features/notebooks/Shelf';

function Desk({ userId, name }: { userId: number; name: string }) {
  const [tool, setTool] = useState<Tool>('pen');
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [color, setColor] = useState('currentColor');
  const { notes, failed, full, add, edit, remove } = useNotes(userId);
  const ink = useInk(userId, tool, size, color);

  return (
    <main className="desk desk-bg relative h-svh w-full overflow-hidden">
      <Greeting userId={userId} name={name} />
      <InkLayer tool={tool} ink={ink} />
      {notes.map((note) => (
        <StickyNote key={note.id} note={note} onEdit={edit} onRemove={remove} />
      ))}
      {failed && (
        <p role="alert" className="absolute inset-x-0 bottom-24 text-center text-sm text-destructive">
          Your notes can’t be saved in this browser.
        </p>
      )}
      <Shelf />
      <Toolbar tool={tool} size={size} color={color} notesFull={full} onTool={setTool} onSize={setSize} onColor={setColor} onNote={add} canUndo={ink.canUndo} onUndo={ink.undo} />
    </main>
  );
}

export default function DeskPage() {
  const { user } = useAuth();
  return user ? <Desk key={user.id} userId={user.id} name={user.nickname} /> : null;
}
