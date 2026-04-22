import type { User, Movie, Favorite, WatchHistory, Subscription } from '@prisma/client'

// Re-export prisma types
export type { User, Movie, Favorite, WatchHistory, Subscription }

// Extended types
export type UserWithSubscription = User & {
  subscription: Subscription | null
}

export type MovieWithFavorite = Movie & {
  isFavorited?: boolean
}

export type FavoriteWithMovie = Favorite & {
  movie: Movie
}

export type WatchHistoryWithMovie = WatchHistory & {
  movie: Movie
}

// API response types
export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  page: number
  totalPages: number
  totalResults: number
}

// NextAuth augmentation
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      role: string
    }
  }

  interface User {
    id: string
    role?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
  }
}
