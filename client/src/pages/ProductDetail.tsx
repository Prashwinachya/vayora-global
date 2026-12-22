import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Reveal } from '../components/common/Reveal';
import { GoldRule } from '../components/common/Section';
import { Seo } from '../components/common/Seo';
import { SmartImage } from '../components/common/SmartImage';
import { ProductCard } from '../components/catalogue/ProductCard';
import { CtaBand } from '../components/layout/CtaBand';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { LoadingBlock } from '../components/ui/Feedback';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';
import { PHOTO } from '../lib/media';
import type { Product } from '../lib/types';
import { cn } from '../lib/utils';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [activeImage, setActiveImage] = useState<string | null>(null);

  const query = useAsync(
    (signal) =>
      api.get<{ product: Product; related: Product[] }>(
        `/products/${slug}`,
        false,
        signal,
      ),
    [slug],
  );

  const product = query.data?.product ?? null;
  const related = query.data?.related ?? [];

  useEffect(() => {
    setActiveImage(product?.imageUrl ?? null);
  }, [product?.id, product?.imageUrl]);

  if (query.loading) {
    return (
      <div className="pt-[var(--header-height)]">
        <LoadingBlock label="Loading product" className="py-12" />
      </div>
    );
  }

  if (query.error || !product) {
    return (
      <div className="pt-[var(--header-height)]">
        <div className="shell flex min-h-[38svh] flex-col items-center justify-center py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center border border-navy-900/12 bg-ivory-200 text-navy-900/45">
            <Icon name="Package" className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-serif text-[30px] text-navy-900">
            {query.error ? 'Product details unavailable' : 'Product not found'}
          </h1>
          <p className="mt-3 max-w-md text-[14px] leading-relaxed text-navy-900/60">
            {query.error ?? 'That product is no longer in the catalogue.'}
          </p>
          <div className="mt-6 flex items-center gap-5">
            {query.error ? (
              <button
                type="button"
                onClick={query.reload}
                className="border-b border-navy-900/25 pb-1 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-navy-900 transition-colors hover:border-gold-500 hover:text-gold-700"
              >
                Try again
              </button>
            ) : null}
            <Link
              to="/products"
              className="border-b border-navy-900/25 pb-1 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-navy-900 transition-colors hover:border-gold-500 hover:text-gold-700"
            >
              Back to catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const gallery = [product.imageUrl, ...product.gallery].filter(Boolean) as string[];

  const attributes: Array<{ label: string; value: string; icon: string }> = [
    { label: 'Origin', value: product.origin ?? '—', icon: 'MapPin' },
    { label: 'HS code', value: product.hsCode ?? '—', icon: 'FileSpreadsheet' },
    { label: 'Unit', value: product.unit, icon: 'Tag' },
    { label: 'Minimum order', value: product.minOrderQty ?? 'On request', icon: 'Package' },
    { label: 'Packaging', value: product.packaging ?? 'To specification', icon: 'PackageCheck' },
    { label: 'Incoterms', value: product.incoterms ?? 'On request', icon: 'Ship' },
    { label: 'Lead time', value: product.leadTime ?? 'On request', icon: 'Clock' },
  ];

  return (
    <>
      <Seo
        title={product.name}
        description={product.shortDescription}
        image={product.imageUrl ?? undefined}
        type="product"
      />

      <div className="bg-navy-950 pb-16 pt-[calc(var(--header-height)+40px)] text-white sm:pb-20">
        <div className="shell">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-sans text-[10.5px] uppercase tracking-[0.16em] text-white/45">
            <Link to="/" className="transition-colors hover:text-white">Home</Link>
            <span aria-hidden>/</span>
            <Link to="/products" className="transition-colors hover:text-white">Products</Link>
            {product.category ? (
              <>
                <span aria-hidden>/</span>
                <Link
                  to={`/products?category=${product.category.slug}`}
                  className="transition-colors hover:text-white"
                >
                  {product.category.name}
                </Link>
              </>
            ) : null}
          </nav>

          <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Gallery */}
            <Reveal>
              <div className="border border-white/10 bg-white/[0.03] p-3 backdrop-blur">
                <SmartImage
                  src={activeImage}
                  alt={product.name}
                  ratio="aspect-[4/3]"
                  priority
                />
                {gallery.length > 1 ? (
                  <div className="mt-3 grid grid-cols-4 gap-3">
                    {gallery.slice(0, 4).map((image, index) => (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        onClick={() => setActiveImage(image)}
                        aria-label={`View image ${index + 1}`}
                        className={cn(
                          'overflow-hidden border transition-colors duration-300',
                          activeImage === image ? 'border-gold-400' : 'border-white/10 hover:border-white/40',
                        )}
                      >
                        <SmartImage src={image} alt="" ratio="aspect-square" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </Reveal>

            {/* Summary */}
            <Reveal delay={0.08}>
              {product.category ? (
                <span className="inline-flex items-center gap-2 border border-gold-400/35 bg-gold-500/10 px-3 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-gold-200">
                  <Icon name={product.category.icon} className="h-3.5 w-3.5" />
                  {product.category.name}
                </span>
              ) : null}
              <h1 className="mt-5 font-serif text-display-sm text-white sm:text-display-md">
                {product.name}
              </h1>
              <p className="mt-5 max-w-prose2 text-[15px] leading-[1.85] text-white/65">
                {product.shortDescription}
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden border border-white/12 bg-white/10 sm:grid-cols-2">
                {attributes.map((attribute) => (
                  <div key={attribute.label} className="flex items-start gap-3 bg-navy-950/70 px-5 py-4">
                    <Icon name={attribute.icon} className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                    <div>
                      <dt className="font-sans text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                        {attribute.label}
                      </dt>
                      <dd className="mt-1 text-[13px] leading-snug text-white/85">{attribute.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#enquire"
                  className="group relative inline-flex h-[54px] items-center justify-center gap-2.5 overflow-hidden rounded-[2px] border border-gold-600 bg-[linear-gradient(115deg,#8E6C33_0%,#B18A48_48%,#DCC28F_100%)] px-8 font-sans text-[11.5px] font-medium uppercase tracking-[0.16em] text-navy-950 transition-all duration-500 hover:shadow-gold"
                >
                  Enquire about this product
                </a>
                <Link
                  to="/products"
                  className="inline-flex h-[54px] items-center justify-center gap-2.5 rounded-[2px] border border-white/30 bg-white/[0.06] px-8 font-sans text-[11.5px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur transition-all duration-500 hover:border-white/60 hover:bg-white/[0.14]"
                >
                  Back to catalogue
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Description & specification */}
      <section className="bg-ivory-200 py-20 sm:py-24">
        <div className="shell grid gap-14 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="block h-px w-8 bg-gold-500" />
              <span className="kicker text-gold-600">Product overview</span>
            </div>
            <h2 className="mt-5 font-serif text-[32px] leading-tight text-navy-900 sm:text-[38px]">
              Specification &amp; supply
            </h2>
            <p className="mt-7 max-w-prose2 text-[15px] leading-[1.9] text-navy-900/70">
              {product.description}
            </p>

            <p className="mt-7 max-w-prose2 text-[13.5px] leading-relaxed text-navy-900/50">
              Grades, tolerances, packaging and labelling are confirmed in writing against your
              requirement. Where the product allows, samples can be arranged before any commercial
              commitment.
            </p>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {[
                { icon: 'ShieldCheck', title: 'Verified supply', text: 'Producers checked before any offer is made.' },
                { icon: 'FileCheck2', title: 'Clean documents', text: 'Full export document set prepared in advance.' },
                { icon: 'Route', title: 'Multimodal freight', text: 'Sea, air, road or rail — planned around the cargo.' },
                { icon: 'UserCheck', title: 'One contact', text: 'A single accountable point from enquiry to delivery.' },
              ].map((point) => (
                <div key={point.title} className="flex items-start gap-3.5 border border-navy-900/10 bg-white px-5 py-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-gold-500/40 text-gold-600">
                    <Icon name={point.icon} className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-serif text-[17px] leading-snug text-navy-900">{point.title}</h3>
                    <p className="mt-1 text-[12px] leading-relaxed text-navy-900/55">{point.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal direction="left" delay={0.1}>
            <div className="border border-navy-900/10 bg-white p-8">
              <h3 className="font-serif text-[24px] leading-snug text-navy-900">Technical specification</h3>
              <span aria-hidden className="mt-4 block h-px w-14 bg-gold-500" />

              {product.specs.length ? (
                <dl className="mt-6">
                  {product.specs.map((spec, index) => (
                    <div key={`${spec.label}-${index}`}>
                      {index > 0 ? <GoldRule className="my-4" /> : null}
                      <div className="flex items-baseline justify-between gap-6">
                        <dt className="text-[12.5px] uppercase tracking-[0.08em] text-navy-900/50">
                          {spec.label}
                        </dt>
                        <dd className="text-right text-[13.5px] font-medium text-navy-900">
                          {spec.value}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-6 text-[13px] leading-relaxed text-navy-900/55">
                  Detailed specifications are confirmed per order. Contact the trade desk with your
                  requirement and we will provide a specification sheet.
                </p>
              )}

              <div className="mt-8 border-t border-navy-900/10 pt-6">
                <p className="text-[12px] leading-relaxed text-navy-900/50">
                  Figures shown are indicative. Final specification, tolerances and pricing are agreed
                  in writing for each order.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Enquiry */}
      <section id="enquire" className="scroll-mt-[calc(var(--header-height)+24px)] bg-white py-20 sm:py-24">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start lg:gap-16">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="block h-px w-8 bg-gold-500" />
              <span className="kicker text-gold-600">Enquire</span>
            </div>
            <h2 className="mt-5 font-serif text-display-sm text-navy-900">
              Request a quotation
            </h2>
            <p className="mt-6 max-w-prose2 text-[15px] leading-[1.85] text-navy-900/65">
              Tell us the volume, destination and any specification preferences. We will come back with
              a priced offer stating the Incoterm, lead time and payment terms.
            </p>

            <div className="mt-8">
              <SmartImage
                src={product.imageUrl ?? PHOTO.qualityInspection}
                alt={product.name}
                ratio="aspect-[4/3]"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <EnquiryForm
              defaultType="BUYER"
              lockType
              product={{ id: product.id, name: product.name }}
              source={`product:${product.slug}`}
              className="shadow-soft"
            />
          </Reveal>
        </div>
      </section>

      {related.length ? (
        <section className="bg-ivory-200 py-20 sm:py-24">
          <div className="shell">
            <div className="flex items-end justify-between gap-6">
              <div>
                <span className="kicker text-gold-600">Related</span>
                <h2 className="mt-4 font-serif text-[32px] leading-tight text-navy-900 sm:text-[38px]">
                  More from this category
                </h2>
              </div>
              <Link
                to={`/products${product.category ? `?category=${product.category.slug}` : ''}`}
                className="hidden font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-navy-900/60 transition-colors hover:text-gold-600 sm:block"
              >
                View all →
              </Link>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand
        kicker="Sourcing something else?"
        title="Send us your specification."
        text="If you cannot find it in the catalogue, we will source it — verified, priced and documented."
        image={PHOTO.bulkVessel}
      />
    </>
  );
}
