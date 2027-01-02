import { IconBell } from '@tabler/icons-react';
import { Popover } from 'radix-ui';
import { Button } from '@/components/ui/button';

export function Notifications() {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button size="icon" variant="ghost" aria-label="Notifications">
          <IconBell />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} className="z-20 w-64 rounded-xl border bg-popover p-4 text-center text-sm text-muted-foreground shadow-md">
          No notifications yet.
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
