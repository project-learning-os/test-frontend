import { useState } from 'react';
import { IconLogout, IconSettings, IconUser } from '@tabler/icons-react';
import { AlertDialog, Avatar, DropdownMenu } from 'radix-ui';
import { Link } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';

const row = 'flex cursor-pointer items-center gap-2 rounded-2xl px-2 py-2 outline-none data-highlighted:bg-accent';

export function AvatarMenu() {
  const { user, logout } = useAuth();
  const [confirming, setConfirming] = useState(false);
  if (!user) return null;

  const initials = user.nickname.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

  return (
    <>
    <DropdownMenu.Root>
      <DropdownMenu.Trigger aria-label="Account menu" title="Account" className="press glass rounded-full p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar.Root className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          <Avatar.Image src={user.profile_picture_url ?? undefined} alt="" className="size-full object-cover" />
          <Avatar.Fallback>{initials}</Avatar.Fallback>
        </Avatar.Root>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="drop glass z-20 min-w-52 rounded-3xl p-2 text-sm">
          <DropdownMenu.Label className="px-2 py-1.5 font-medium">{user.nickname}<span className="block text-xs font-normal text-muted-foreground">{user.email}</span></DropdownMenu.Label>
          <DropdownMenu.Item asChild className={row}>
            <Link to="/profile"><IconUser size={16} />Profile</Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={row}>
            <Link to="/settings"><IconSettings size={16} />Settings</Link>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="mx-2 my-1 h-px bg-foreground/10" />
          <DropdownMenu.Item
            className={row}
            onSelect={() => setConfirming(true)}
          >
            <IconLogout size={16} />
            Log out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
    <AlertDialog.Root open={confirming} onOpenChange={setConfirming}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="shade fixed inset-0 z-30 bg-foreground/20" />
        <AlertDialog.Content className="modal glass fixed top-1/2 left-1/2 z-40 w-[min(20rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl p-5">
          <AlertDialog.Title className="font-heading font-semibold">Log out?</AlertDialog.Title>
          <AlertDialog.Description className="mt-1 text-sm text-muted-foreground">You’ll need to sign in again to get back to your desk.</AlertDialog.Description>
          <div className="mt-5 flex justify-end gap-2 text-sm">
            <AlertDialog.Cancel className="press rounded-full px-4 py-2 hover:bg-accent">Cancel</AlertDialog.Cancel>
            <AlertDialog.Action className="press rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground" onClick={() => logout().catch(() => undefined)}>Log out</AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
    </>
  );
}
