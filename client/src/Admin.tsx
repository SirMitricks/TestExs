import { useState, type FormEvent } from 'react';
import { API, ProductCard, type Product, type User } from './App';

export default function Admin({ user }: { user: User }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [deleteId, setDeleteId] = useState('');

  // Логин и пароль админа — сервер проверяет их при POST и DELETE
  const adminHeaders = {
    'Content-Type': 'application/json',
    'x-login': encodeURIComponent(user.login),
    'x-password': encodeURIComponent(user.password),
  };

  // GET — работает без прав админа
  const getProducts = async () => {
    const res = await fetch(`${API}/products`);
    const data = await res.json();
    if (Array.isArray(data)) setProducts(data);
  };

  // Если сервер вернул ошибку (401, 403, 404...) — показываем её
  const checkError = async (res: Response) => {
    if (!res.ok) alert((await res.json()).message);
  };

  // POST — только админ
  const addProduct = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${API}/products`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ name, price: Number(price) }),
    });
    await checkError(res);
    setName('');
    setPrice('');
    getProducts();
  };

  // DELETE — только админ
  const deleteProduct = async (id: number | string) => {
    const res = await fetch(`${API}/products/${id}`, { method: 'DELETE', headers: adminHeaders });
    await checkError(res);
    setDeleteId('');
    getProducts();
  };

  const box = 'space-y-2 rounded-xl border border-stone-200 bg-white p-4';
  const input = 'w-full rounded-lg border border-stone-300 px-3 py-2';
  const button = 'w-full rounded-lg py-2 text-white';

  return (
    <>
      <h1 className="mb-4 text-3xl font-bold">Админ-панель</h1>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className={box}>
          <h2 className="font-semibold">GET — получить товары</h2>
          <button onClick={getProducts} className={`${button} bg-green-700`}>GET</button>
        </div>

        <form onSubmit={addProduct} className={box}>
          <h2 className="font-semibold">POST — добавить товар</h2>
          <input className={input} placeholder="Название" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className={input} type="number" placeholder="Цена" value={price} onChange={(e) => setPrice(e.target.value)} required />
          <button className={`${button} bg-blue-600`}>POST</button>
        </form>

        <form onSubmit={(e) => { e.preventDefault(); deleteProduct(deleteId); }} className={box}>
          <h2 className="font-semibold">DELETE — удалить товар</h2>
          <input className={input} type="number" placeholder="ID товара" value={deleteId} onChange={(e) => setDeleteId(e.target.value)} required />
          <button className={`${button} bg-red-600`}>DELETE</button>
        </form>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onDelete={() => deleteProduct(p.id)} />
        ))}
      </div>
    </>
  );
}
