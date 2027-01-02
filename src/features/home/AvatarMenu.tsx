import { IconLogout } from '@tabler/icons-react';
import { Avatar, DropdownMenu } from 'radix-ui';
import { useAuth } from '@/contexts/AuthContext';

export function AvatarMenu() {
  const { user, logout } = useAuth();
  if (!user) return null;

  const initials = user.nickname.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger aria-label="Account menu" className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar.Root className="flex size-9 items-center justify-center overflow-hidden rounded-full border bg-accent text-sm font-medium">
          <Avatar.Image src={user.profile_picture_url ?? undefined} alt="" className="size-full object-cover" />
          <Avatar.Fallback>{initials}</Avatar.Fallback>
        </Avatar.Root>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-20 min-w-44 rounded-xl border bg-popover p-1 text-sm shadow-md">
          <DropdownMenu.Label className="px-2 py-1.5 font-medium">{user.nickname}</DropdownMenu.Label>
          <DropdownMenu.Item
            className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 outline-none data-highlighted:bg-accent"
            onSelect={() => logout().catch(() => undefined)}
          >
            <IconLogout size={16} />
            Log out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
