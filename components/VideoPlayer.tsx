'use client'

import { useState } from 'react'
import { PlayIcon, XMarkIcon } from '@heroicons/react/24/solid'
import Image from 'next/image'
import { getBackdropUrl } from '@/lib/tmdb'

interface VideoPlayerProps {
  trailerKey: string | null
  backdropPath: string | null
  title: string
}

export default function VideoPlayer({ trailerKey, backdropPath, title }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false)

  if (!trailerKey) {
    return (
      <div className="relative aspect-video bg-background-card rounded-xl overflow-hidden flex items-center justify-center">
        {backdropPath ? (
          <Image
            src={getBackdropUrl(backdropPath, 'w1280')}
            alt={title}
            fill
            className="object-cover opacity-40"
          />
        ) : null}
        <div className="relative z-10 text-center">
          <PlayIcon className="w-16 h-16 text-gray-500 mx-auto mb-2" />
          <p className="text-gray-500 text-sm">Trailer não disponível</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative aspect-video rounded-xl overflow-hidden bg-black">
      {!playing ? (
        <>
          {backdropPath && (
            <Image
              src={getBackdropUrl(backdropPath, 'w1280')}
              alt={title}
              fill
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <button
              onClick={() => setPlaying(true)}
              className="group flex items-center justify-center w-20 h-20 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-all duration-200 hover:scale-110"
              aria-label="Reproduzir trailer"
            >
              <PlayIcon className="w-10 h-10 text-white ml-1" />
            </button>
          </div>
          <div className="absolute bottom-4 left-4 right-4">
            <p className="text-white font-semibold text-lg drop-shadow-lg">{title}</p>
            <p className="text-gray-300 text-sm">Clique para assistir ao trailer</p>
          </div>
        </>
      ) : (
        <>
          <iframe
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0&modestbranding=1`}
            title={`Trailer — ${title}`}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          <button
            onClick={() => setPlaying(false)}
            className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-black/70 hover:bg-black text-white transition-colors"
            aria-label="Fechar player"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </>
      )}
    </div>
  )
}
