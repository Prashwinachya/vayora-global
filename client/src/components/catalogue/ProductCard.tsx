import { Link } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { SmartImage } from '../common/SmartImage';
import type { Product } from '../../lib/types';
import { cn } from '../../lib/utils';

/**
 * Catalogue card. Presents the product photograph, category, name and the
 * headline commercial attributes (origin, unit, minimum order).
 */
export function ProductCard({ product, className }: { product: Product; className?: string }) {
  return (
    <Link
      to={`/products/${product.slug}`}
      className={cn(
        'group relative flex flex-col border border-navy-900/10 bg-white transition-all duration-500 ease-luxe hover:border-gold-500/45 hover:shadow-lift',
        className,
      )}
    >
      <div className="relative overflow-hidden">
        <SmartImage
          src={product.imageUrl}
          alt={product.name}
          ratio="aspect-[4/3]"
          className="transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.06]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(10,19,34,0.55)_100%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        {product.category ? (
          <span className="absolute left-4 top-4 border border-white/25 bg-navy-950/55 px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-white/85 backdrop-blur">
            {product.category.name}
          </span>
        ) : null}
        {product.featured ? (
          <span className="absolute right-4 top-4 flex items-center gap-1.5 border border-gold-400/40 bg-gold-500/15 px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.16em] text-gold-200 backdrop-blur">
            <Icon name="Sparkles" className="h-3 w-3" />
            Featured
          </span>
        ) : null}
        <span className="absolute bottom-4 right-4 flex h-9 w-9 translate-y-2 items-center justify-center border border-white/25 bg-white/10 text-white opacity-0 backdrop-blur transition-all duration-500 ease-luxe group-hover:translate-y-0 group-hover:opacity-100">
          <Icon name="ArrowUpRight" className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-[21px] leading-snug text-navy-900 transition-colors duration-400 group-hover:text-gold-700">
          {product.name}
        </h3>
        <p className="mt-2.5 line-clamp-2 flex-1 text-[13px] leading-relaxed text-navy-900/60">
          {product.shortDescription}
        </p>

        <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-navy-900/8 pt-4">
          {product.origin ? (
            <div className="flex items-center gap-2">
              <dt className="sr-only">Origin</dt>
              <Icon name="MapPin" className="h-3.5 w-3.5 text-gold-600" />
              <dd className="font-sans text-[11px] uppercase tracking-[0.1em] text-navy-900/60">
                {product.origin}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center gap-2">
            <dt className="sr-only">Unit</dt>
            <Icon name="Tag" className="h-3.5 w-3.5 text-gold-600" />
            <dd className="font-sans text-[11px] uppercase tracking-[0.1em] text-navy-900/60">
              {product.unit}
              {product.minOrderQty ? ` · ${product.minOrderQty}` : ''}
            </dd>
          </div>
        </dl>
      </div>
    </Link>
  );
}

export default ProductCard;
