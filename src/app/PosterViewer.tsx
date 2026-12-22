'use client'

import { type Ref, useImperativeHandle } from 'react'
import Image from 'next/image'
import { ArrowUpRight, X } from 'lucide-react'
import { useDialogMotion } from './useDialogMotion'
import styles from './PosterViewer.module.css'

export type Poster = {
  src: string
  width: number
  height: number
  title: string
  alt: string
}

export type PosterViewerHandle = {
  open: (poster: Poster, trigger: HTMLElement | null) => void
}

/** Reads a poster over the page, so its small print is legible without leaving. */
export function PosterViewer({ ref }: { ref: Ref<PosterViewerHandle> }) {
  const { item, isClosing, open, close, dialogRef, closeButtonRef } = useDialogMotion<Poster>()

  useImperativeHandle(ref, () => ({ open }), [open])

  if (!item) return null

  return (
    <div
      ref={dialogRef}
      className={`${styles.dialog} ${isClosing ? styles.closing : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <button type="button" className={styles.backdrop} onClick={close} tabIndex={-1} aria-label="Close poster" />
      <div className={styles.panel}>
        <div className={styles.head}>
          <span>{item.title}</span>
          <a href={item.src} target="_blank" rel="noopener noreferrer" aria-label="Open the poster image at full size">
            Full size <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <button ref={closeButtonRef} type="button" onClick={close} aria-label="Close poster">
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.sheet} tabIndex={0} role="region" aria-label="Poster">
          <Image
            src={item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            sizes="(max-width: 900px) 94vw, 862px"
            loading="eager"
          />
        </div>
      </div>
    </div>
  )
}
