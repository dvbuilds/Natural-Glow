
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/public.js';
import { useApi } from '../hooks/useApi.js';
import { optimizeImage } from '../lib/format.js';
import ImageSlot from '../components/ui/ImageSlot.jsx';

const COUNT = 4;
const FETCH = 12;

function Tile({ item, index, onOpen }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const label = item?.title || item?.caption || 'Salon gallery';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${index * 60}ms` }}
      className={`group relative overflow-hidden rounded-2xl bg-neutral-100 shadow-sm
        transition-all duration-700 ease-out 
        ${visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
    >
      {item ? (
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${label}`}
          className="relative block aspect-[3/4] w-full overflow-hidden focus-visible:ring-4 focus-visible:ring-primary/60"
        >
          <img
            src={optimizeImage(
              item.image.url,
              'f_auto,q_auto,w_800,h_1067,c_fill,g_auto'
            )}
            alt={label}
            loading="lazy"
            draggable="false"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />

          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <span className="absolute inset-x-0 bottom-0 p-4 text-left text-sm font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            {label}
          </span>
        </button>
      ) : (
        <ImageSlot
          src=""
          alt="Salon gallery"
          label={`Gallery image ${index + 1}`}
          hint="Upload in Admin → Gallery"
          className="aspect-[3/4] w-full"
        />
      )}
    </div>
  );
}

export default function GalleryPreview() {
  const { data } = useApi(
    (signal) =>
      publicApi.gallery({ limit: FETCH, sort: 'displayOrder' }, signal),
    []
  );

  const items = (data || []).slice(0, COUNT);
  const shown = items;

  const [open, setOpen] = useState(null);

  return (
    <section className="section pt-40">
      <div className="container-x">
        <h2 className="section-title text-center">Gallery</h2>

        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-neutral-500">
          A peek at our latest work. Tap any photo to explore.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {Array.from({ length: COUNT }).map((_, i) => (
            <Tile
              key={items[i]?._id || `slot-${i}`}
              item={items[i] || null}
              index={i}
              onOpen={() => setOpen(i)}
            />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to="/gallery" className="btn btn-primary">
            View Full Gallery
          </Link>
        </div>
      </div>

      {open !== null && shown[open] && (
        <Lightbox
          items={shown}
          index={open}
          onClose={() => setOpen(null)}
          onChange={setOpen}
        />
      )}
    </section>
  );
}
