'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { Modal } from '@/components/ui/animated-modal';

interface VideoPopupProps {
  imageSrc: string;
  imageAlt: string;
  youtubeEmbedUrl: string;
  title: string;
  className?: string;
}

export function VideoPopup({
  imageSrc,
  imageAlt,
  youtubeEmbedUrl,
  title,
  className = '',
}: VideoPopupProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const embed = new URL(youtubeEmbedUrl);
  const videoId = embed.pathname.split('/').filter(Boolean).at(-1);
  embed.searchParams.set('autoplay', '1');

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={title}
        aria-haspopup="dialog"
        className="group/video relative block w-full cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
      >
        <Image
          src={imageSrc}
          alt={imageAlt}
          width={800}
          height={600}
          sizes="(min-width: 1024px) 768px, 90vw"
          className="h-auto w-full rounded-lg shadow-lg motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/video:scale-105"
        />
        <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-black/60 text-white opacity-0 group-hover/video:opacity-100 group-focus-visible/video:opacity-100 motion-safe:transition-opacity motion-safe:duration-200">
          <span className="mb-2 rounded-full bg-white/20 p-4 backdrop-blur-sm"><Play size={32} fill="currentColor" /></span>
          <span className="text-lg font-medium">Watch our Full Demo</span>
        </span>
      </button>

      {open && (
        <Modal className="max-w-4xl" labelledBy={titleId} closeLabel="Close video" onClose={() => setOpen(false)}>
          <div>
            <h5 id={titleId} className="sr-only">{title}</h5>
            <iframe
              className="aspect-video w-full rounded-lg border-0"
              src={embed.toString()}
              title={title}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <a
              href={'https://www.youtube.com/watch?v=' + videoId}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center text-sm text-cyan-300 underline"
            >
              Open on YouTube
            </a>
          </div>
        </Modal>
      )}
    </div>
  );
}
