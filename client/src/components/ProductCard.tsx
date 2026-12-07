import type { Product } from '../types';

interface Props {
  product: Product;
  onDelete?: (id: number) => void;
}

const formatPrice = (n: number) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n);

export default function ProductCard({ product, onDelete }: Props) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="grid h-28 place-items-center bg-gradient-to-br from-accent-light to-orange-50 text-4xl font-bold text-accent">
        {product.name.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 p-4">
        <h3 className="font-semibold">{product.name}</h3>
        <p className="mt-1 text-lg font-semibold">{formatPrice(product.price)}</p>
        <p className="mt-1 text-xs text-stone-500">
          #{product.id} · {new Date(product.created_at).toLocaleDateString('ru-RU')}
        </p>
      </div>

      {onDelete && (
        <button
          onClick={() => onDelete(product.id)}
          className="mx-4 mb-4 rounded-lg border border-red-200 py-1.5 text-red-600 hover:bg-red-600 hover:text-white"
        >
          Удалить
        </button>
      )}
    </article>
  );
}
