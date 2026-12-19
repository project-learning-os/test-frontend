import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './App.css'

function App() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        refetchOnMount: true,
        refetchOnReconnect: true,
        retry: 1,
        staleTime: 2 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
      },
    },
  });

  return (
    <>
      <QueryClientProvider client={queryClient}>
        
      </QueryClientProvider>
    </>
  )
}

export default App
