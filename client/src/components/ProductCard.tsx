import type { Product } from '../types';

interface Props {
  product: Product;
  onDelete?: (id: number) => void;
}

const formatPrice = (n: number) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n);

export default function ProductCard({ product, onDelete }: Props) {
  return (
    <article className="card">
      <div className="card-thumb">{product.name.charAt(0).toUpperCase()}</div>
      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="price">{formatPrice(product.price)}</p>
        <p className="muted">#{product.id} · {new Date(product.created_at).toLocaleDateString('ru-RU')}</p>
      </div>
      {onDelete && (
        <button className="btn btn-danger" onClick={() => onDelete(product.id)}>
          Удалить
        </button>
      )}
    </article>
  );
}
