import { IconBell } from '@tabler/icons-react';
import { Popover } from 'radix-ui';
import { Button } from '@/components/ui/button';

export function Notifications() {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button size="icon" variant="ghost" aria-label="Notifications" title="Notifications" className="press glass size-10 rounded-full">
          <IconBell className="size-[22px]" stroke={1.7} />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} className="drop glass z-20 w-64 rounded-3xl p-5 text-center text-sm text-muted-foreground">
          No notifications yet.
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
