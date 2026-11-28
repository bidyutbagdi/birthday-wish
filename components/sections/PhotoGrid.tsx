'use client'

/* eslint-disable @next/next/no-img-element */

type Props = {
  /** Image URLs (e.g. "/ref/photo1.jpg"). Fewer than 9 are repeated. */
  photos: string[]
  className?: string
}

/* Desktop mosaic layout (6 columns x 4 rows). On mobile it falls back to a simple 2-column grid. */
const AREAS = [
  'md:[grid-area:a]',
  'md:[grid-area:b]',
  'md:[grid-area:c]',
  'md:[grid-area:d]',
  'md:[grid-area:e]',
  'md:[grid-area:f]',
  'md:[grid-area:g]',
  'md:[grid-area:h]',
  'md:[grid-area:i]',
]

export default function PhotoGrid({ photos, className = '' }: Props) {
  if (photos.length === 0) return null

  return (
    <section
      aria-label="Photo grid"
      className={`relative h-[min(100svh,780px)] min-h-[480px] overflow-hidden bg-[#111] ${className}`}
    >
      <div
        className={[
          'absolute inset-0 grid gap-[3px]',
          'grid-cols-2 auto-rows-[34vw]',
          "md:auto-rows-auto md:grid-cols-6 md:grid-rows-4",
          "md:[grid-template-areas:'a_a_b_b_c_c'_'a_a_d_d_c_c'_'e_f_d_d_g_g'_'e_h_h_i_g_g']",
        ].join(' ')}
      >
        {AREAS.map((area, i) => (
          <div key={i} className={`group relative min-h-0 overflow-hidden ${area}`}>
            <img
              src={photos[i % photos.length]}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover saturate-90 transition duration-700 group-hover:scale-[1.07] group-hover:saturate-125"
            />
          </div>
        ))}
      </div>
    </section>
  )
}
