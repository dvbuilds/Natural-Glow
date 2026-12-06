import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import OffersSection from '../components/offers/OffersSection.jsx';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback.jsx';
import Icon from '../components/ui/Icon.jsx';
import { useServices } from '../context/ServicesContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { MAKEUP_CATEGORIES, label } from '../lib/constants.js';
import { formatPrice, optimizeImage } from '../lib/format.js';

// Short, always-true notes shown under the price list (no claims about products, years or staff).
const NOTES = [
  { icon: 'tag', title: 'Clear prices', text: '“From” means the price starts at that amount and the final price is confirmed with you.' },
  { icon: 'calendar', title: 'Request, then confirm', text: 'Booking sends a request only. Your time is held once our team confirms it.' },
  { icon: 'message', title: 'Ask us anything', text: 'Unsure which look suits your outfit or occasion? Message us before you book.' },
];

// One makeup service as its own card: photo (or a soft placeholder), name, short description and a prominent price.
function PriceCard({ service }) {
  const { imageUrl, name, description, durationMinutes, price, priceType, _id } = service;
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-sage-100 via-cream-100 to-gold-200">
        {imageUrl ? (
          <img
            src={optimizeImage(imageUrl, 'f_auto,q_auto,w_700,c_fill,ar_4:3,g_auto')}
            alt={name}
            loading="lazy"
            draggable="false"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-olive-600/60" aria-hidden="true">
            <Icon name="sparkle" size={56} strokeWidth={1} />
          </div>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-cream-50/95 px-3.5 py-1.5 font-serif text-lg text-olive-900 shadow-md">
          {formatPrice(price, priceType)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-medium uppercase tracking-wider text-olive-600">{label(service.category)}</p>
        <h3 className="mt-1 font-serif text-xl leading-snug">{name}</h3>
        {description && <p className="mt-2 mb-5 line-clamp-3 text-sm text-ink/70">{description}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-gold-300/60 pt-4">
          {durationMinutes ? (
            <p className="flex items-center gap-1 text-xs text-ink/55">
              <Icon name="clock" size={13} /> {durationMinutes} min
            </p>
          ) : (
            <span />
          )}
          <Link to={`/contact?service=${_id}#booking`} className="btn btn-primary btn-sm">
            Book now
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function Pricing() {
  const { settings } = useSettings();
  const { services, loading, error, reload } = useServices();
  usePageMeta({
    title: `Pricing | ${settings.salonName}`,
    // description: `Service prices at ${settings.salonName}, plus current offers and bridal packages.`,
    description: `Makeup and bridal makeup prices at ${settings.salonName}, plus current offers and bridal packages.`,
    path: '/pricing',
  });

  // Makeup-only website: group by Makeup / Bridal. Each group is a heading over a grid of cards
  // (instead of one big card holding a single list).
  const groups = useMemo(
    () =>
      MAKEUP_CATEGORIES.map((category) => ({ category, items: services.filter((s) => s.category === category) })).filter((g) => g.items.length),
    [services]
  );

  return (
    <>
      {/* <PageHeader eyebrow="Transparent pricing" title="Pricing">
        Prices shown are the salon’s current listed prices. “From” means the price starts at that amount.
      </PageHeader> */}
      <PageHeader eyebrow="Transparent pricing" title="Makeup Pricing">
        Every look, with its price up front. Pick a look and send an appointment request in a minute.
      </PageHeader>

      <section className="section pt-4">
        <div className="container-x">
          {loading && !services.length && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-96" />)}</div>
          )}
          {error && !services.length && <ErrorState error={error} onRetry={reload} />}
          {!loading && !error && !services.length && <EmptyState title="Prices coming soon">Our price list will appear here shortly.</EmptyState>}

          <div className="space-y-14">
            {groups.map((g) => (
              <div key={g.category}>
                <div className="flex items-center gap-4">
                  <h2 className="font-serif text-2xl sm:text-3xl">{g.category === 'bridal' ? 'Bridal Makeup' : 'Makeup'}</h2>
                  <span className="h-px flex-1 bg-gold-400/70" aria-hidden="true" />
                  <span className="chip">{g.items.length} {g.items.length === 1 ? 'look' : 'looks'}</span>
                </div>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((s) => <PriceCard key={s._id} service={s} />)}
                </div>
              </div>
            ))}
          </div>

          {groups.length > 0 && (
            <ul className="mt-14 grid gap-5 md:grid-cols-3">
              {NOTES.map((n) => (
                <li key={n.title} className="flex items-start gap-4 rounded-2xl border border-gold-300/70 bg-sage-100/60 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-50 text-olive-700 shadow-sm">
                    <Icon name={n.icon} size={18} />
                  </span>
                  <span>
                    <span className="block font-serif text-lg leading-tight">{n.title}</span>
                    <span className="mt-1 block text-sm text-ink/65">{n.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="bg-sage-100/70 section">
        <div className="container-x">
          <OffersSection />
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="rounded-3xl bg-olive-800 px-6 py-12 text-center text-cream-100 sm:px-12">
            <h2 className="font-serif text-3xl text-cream-50 sm:text-4xl">Ready for your look?</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-cream-200/85">
              Send an appointment request and our team will confirm the time with you.
            </p>
            <Link to="/contact#booking" className="btn mt-7 bg-cream-50 text-olive-900 hover:bg-cream-200">
              Book an Appointment
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
