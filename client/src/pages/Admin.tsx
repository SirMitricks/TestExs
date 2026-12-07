import { useState, type FormEvent } from 'react';
import { api } from '../api/client';
import { useAuth } from '../AuthContext';
import ProductCard from '../components/ProductCard';
import type { Product } from '../types';

const panelClass = 'flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4';
const inputClass =
  'rounded-lg border border-stone-200 px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent-light';
const badgeClass = 'mr-2 rounded px-2 py-0.5 text-xs font-bold text-white';

export default function Admin() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [form, setForm] = useState({ name: '', price: '' });
  const [deleteId, setDeleteId] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const run = async (fn: () => Promise<string>) => {
    setStatus(null);
    try {
      setStatus({ ok: true, text: await fn() });
    } catch (e) {
      setStatus({ ok: false, text: (e as Error).message });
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
      <h1 className="text-3xl font-bold">Админ-панель</h1>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div className={panelClass}>
          <h2 className="font-semibold">
            <span className={`${badgeClass} bg-green-700`}>GET</span>Получить товары
          </h2>
          <p className="text-sm text-stone-500">Доступно всем.</p>
          <button onClick={handleGet} className="mt-auto rounded-lg bg-accent py-2 text-white hover:bg-accent-dark">
            Отправить GET
          </button>
        </div>

        <form className={panelClass} onSubmit={handleCreate}>
          <h2 className="font-semibold">
            <span className={`${badgeClass} bg-blue-600`}>POST</span>Добавить товар
          </h2>
          <input
            className={inputClass}
            placeholder="Название"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className={inputClass}
            placeholder="Цена"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <button className="rounded-lg bg-accent py-2 text-white hover:bg-accent-dark">Отправить POST</button>
        </form>

        <form className={panelClass} onSubmit={handleDelete}>
          <h2 className="font-semibold">
            <span className={`${badgeClass} bg-red-600`}>DELETE</span>Удалить товар
          </h2>
          <input
            className={inputClass}
            placeholder="ID товара"
            type="number"
            min="1"
            value={deleteId}
            onChange={(e) => setDeleteId(e.target.value)}
            required
          />
          <button className="mt-auto rounded-lg border border-red-200 py-2 text-red-600 hover:bg-red-600 hover:text-white">
            Отправить DELETE
          </button>
        </form>
      </div>

      {status && <p className={`mt-4 ${status.ok ? 'text-green-700' : 'text-red-600'}`}>{status.text}</p>}

      {products && (
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onDelete={remove} />
          ))}
        </div>
      )}
    </section>
  );
}
