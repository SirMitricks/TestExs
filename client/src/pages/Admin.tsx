import { useState, type FormEvent } from 'react';
import { api } from '../api/client';
import { useAuth } from '../AuthContext';
import ProductCard from '../components/ProductCard';
import type { Product } from '../types';

export default function Admin() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [form, setForm] = useState({ name: '', price: '' });
  const [deleteId, setDeleteId] = useState('');
  const [status, setStatus] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const run = async (fn: () => Promise<string>) => {
    setStatus(null);
    try {
      setStatus({ type: 'ok', text: await fn() });
    } catch (e) {
      setStatus({ type: 'error', text: (e as Error).message });
    }
  };

  // GET — работает и без прав админа
  const handleGet = () =>
    run(async () => {
      const data = await api.getProducts();
      setProducts(data);
      return `GET: получено записей — ${data.length}`;
    });

  // POST — только админ
  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      const created = await api.createProduct(form.name, Number(form.price), token);
      setForm({ name: '', price: '' });
      setProducts((prev) => (prev ? [...prev, created] : [created]));
      return `POST: добавлен «${created.name}» (id ${created.id})`;
    });
  };

  // DELETE — только админ
  const remove = (id: number) =>
    run(async () => {
      await api.deleteProduct(id, token);
      setProducts((prev) => prev?.filter((p) => p.id !== id) ?? prev);
      return `DELETE: удалён товар id ${id}`;
    });

  const handleDelete = (e: FormEvent) => {
    e.preventDefault();
    remove(Number(deleteId)).then(() => setDeleteId(''));
  };

  return (
    <section>
      <h1>Админ-панель</h1>

      <div className="panels">
        <div className="panel">
          <h2><span className="method get">GET</span> Получить товары</h2>
          <p className="muted">Доступно всем.</p>
          <button className="btn btn-primary" onClick={handleGet}>Отправить GET</button>
        </div>

        <form className="panel form" onSubmit={handleCreate}>
          <h2><span className="method post">POST</span> Добавить товар</h2>
          <input
            placeholder="Название"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            placeholder="Цена"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <button className="btn btn-primary">Отправить POST</button>
        </form>

        <form className="panel form" onSubmit={handleDelete}>
          <h2><span className="method delete">DELETE</span> Удалить товар</h2>
          <input
            placeholder="ID товара"
            type="number"
            min="1"
            value={deleteId}
            onChange={(e) => setDeleteId(e.target.value)}
            required
          />
          <button className="btn btn-danger">Отправить DELETE</button>
        </form>
      </div>

      {status && <p className={status.type === 'ok' ? 'success' : 'error'}>{status.text}</p>}

      {products && (
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onDelete={remove} />
          ))}
        </div>
      )}
    </section>
  );
}
