import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { listNotebooks } from './store';

export function useNotebooks() {
  const userId = useAuth().user!.id;
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['notebooks', userId], queryFn: () => listNotebooks(userId), staleTime: 0, networkMode: 'always' });
  const refresh = () => client.invalidateQueries({ queryKey: ['notebooks', userId] });
  return { userId, notebooks: query.data ?? [], isLoading: query.isLoading, isError: query.isError, refresh };
}
