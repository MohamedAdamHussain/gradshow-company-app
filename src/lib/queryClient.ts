import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 min
      gcTime: 5 * 60 * 1000, // 5 min
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// =====================================================
// Company App Query Keys
// =====================================================
export const queryKeys = {
  // auth
  me: ['auth', 'me'] as const,

  // dashboard
  stats: ['company', 'stats'] as const,

  // students
  students: (filters?: unknown) => ['company', 'students', filters ?? {}] as const,
  student: (id: number) => ['company', 'students', id] as const,

  // leaderboard
  leaderboard: (batchId?: number) => ['company', 'leaderboard', batchId ?? 'all'] as const,

  // showcase
  showcase: (filters?: unknown) => ['company', 'showcase', filters ?? {}] as const,

  // hackathons
  hackathons: (batchId?: number) => ['company', 'hackathons', batchId ?? 'all'] as const,
  hackathon: (id: number) => ['company', 'hackathons', id] as const,

  // reference data
  batches: ['company', 'batches'] as const,
  tracks: ['company', 'tracks'] as const,
  skills: ['company', 'skills'] as const,
}
