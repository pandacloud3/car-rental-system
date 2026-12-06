import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { api, formatMoney } from '../../api/api';

const EMPTY_CAR = {
  brand: '',
  model: '',
  car_type: 'Седан',
  year: '',
  car_value: '',
  daily_rate: '',
  deposit_amount: '',
  image_url: '',
};

export default function AdminCarsTab({ cars, rentals, onRefresh, onError }) {
  const [newCar, setNewCar] = useState(EMPTY_CAR);
  const [editCar, setEditCar] = useState(null);

  const handleAddCar = async (e) => {
    e.preventDefault();
    onError('');
    try {
      await api.createCar({
        brand: newCar.brand,
        model: newCar.model,
        car_type: newCar.car_type,
        year: Number(newCar.year),
        car_value: Number(newCar.car_value),
        daily_rate: Number(newCar.daily_rate),
        deposit_amount: Number(newCar.deposit_amount),
        image_url: newCar.image_url.trim() || null,
      });
      setNewCar(EMPTY_CAR);
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleEditCarSubmit = async (e) => {
    e.preventDefault();
    onError('');
    try {
      await api.updateCar(editCar.id, {
        brand: editCar.brand,
        model: editCar.model,
        car_type: editCar.car_type,
        year: Number(editCar.year),
        car_value: Number(editCar.car_value),
        daily_rate: Number(editCar.daily_rate),
        deposit_amount: Number(editCar.deposit_amount),
        image_url: editCar.image_url?.trim() || null,
      });
      setEditCar(null);
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleDeleteCar = async (carId) => {
    onError('');
    try {
      await api.deleteCar(carId);
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddCar}
        className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4"
      >
        <h3 className="font-bold text-[#141414]">Додати автомобіль в автопарк</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Марка</label>
            <input
              required
              placeholder="напр. Audi"
              value={newCar.brand}
              onChange={(e) => setNewCar({ ...newCar, brand: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Модель</label>
            <input
              required
              placeholder="напр. Q7"
              value={newCar.model}
              onChange={(e) => setNewCar({ ...newCar, model: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Тип кузова</label>
            <select
              value={newCar.car_type}
              onChange={(e) => setNewCar({ ...newCar, car_type: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            >
              {['Седан', 'Кросовер', 'Хетчбек', 'Бізнес', 'Електро'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Рік випуску</label>
            <input
              required
              type="number"
              min="1990"
              max="2030"
              placeholder="напр. 2024"
              value={newCar.year}
              onChange={(e) => setNewCar({ ...newCar, year: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Вартість авто ($)</label>
            <input
              required
              type="number"
              min="1"
              placeholder="напр. 35000"
              value={newCar.car_value}
              onChange={(e) => setNewCar({ ...newCar, car_value: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Ціна прокату за добу (грн)</label>
            <input
              required
              type="number"
              min="1"
              placeholder="напр. 2200"
              value={newCar.daily_rate}
              onChange={(e) => setNewCar({ ...newCar, daily_rate: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Заставна сума (грн)</label>
            <input
              required
              type="number"
              min="0"
              placeholder="напр. 10000"
              value={newCar.deposit_amount}
              onChange={(e) => setNewCar({ ...newCar, deposit_amount: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Фото авто (URL, опціонально)</label>
            <input
              type="url"
              placeholder="https://..."
              value={newCar.image_url}
              onChange={(e) => setNewCar({ ...newCar, image_url: e.target.value })}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> Додати авто
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">Авто</th>
              <th className="px-4 py-3">Тип / Рік</th>
              <th className="px-4 py-3">Тариф / доба</th>
              <th className="px-4 py-3">Застава</th>
              <th className="px-4 py-3">Статус</th>
              <th className="px-4 py-3 text-right">Дії</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {cars.map((car) => {
              const hasActiveRental = rentals.some((r) => r.car_id === car.id && r.status === 'ACTIVE');
              return (
                <tr key={car.id}>
                  <td className="px-4 py-3 font-semibold">{car.brand} {car.model}</td>
                  <td className="px-4 py-3 text-stone-600">{car.car_type}, {car.year}</td>
                  <td className="px-4 py-3 font-medium">{formatMoney(car.daily_rate)}</td>
                  <td className="px-4 py-3">{formatMoney(car.deposit_amount)}</td>
                  <td className="px-4 py-3">
                    {car.is_available ? (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                        Вільне
                      </span>
                    ) : hasActiveRental ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        У прокаті
                      </span>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                          На ремонті
                        </span>
                        <button
                          onClick={() => api.updateCar(car.id, { is_available: true }).then(onRefresh)}
                          className="rounded-lg bg-emerald-700 px-2 py-0.5 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                          Повернути в прокат
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => setEditCar({ ...car, image_url: car.image_url || '' })}
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-[#141414]"
                        title="Редагувати авто"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCar(car.id)}
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                        title="Видалити авто"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editCar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleEditCarSubmit}
            className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#141414]">
                Редагувати: {editCar.brand} {editCar.model}
              </h3>
              <button type="button" onClick={() => setEditCar(null)} className="text-stone-400 hover:text-[#141414]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Марка</label>
                <input
                  required
                  value={editCar.brand}
                  onChange={(e) => setEditCar({ ...editCar, brand: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Модель</label>
                <input
                  required
                  value={editCar.model}
                  onChange={(e) => setEditCar({ ...editCar, model: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Тариф за добу (грн)</label>
                <input
                  required
                  type="number"
                  value={editCar.daily_rate}
                  onChange={(e) => setEditCar({ ...editCar, daily_rate: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-600">Застава (грн)</label>
                <input
                  required
                  type="number"
                  value={editCar.deposit_amount}
                  onChange={(e) => setEditCar({ ...editCar, deposit_amount: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-600">Посилання на фото авто (URL)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={editCar.image_url}
                  onChange={(e) => setEditCar({ ...editCar, image_url: e.target.value })}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditCar(null)}
                className="w-1/3 rounded-xl border border-stone-300 py-2 text-sm font-medium text-stone-700"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="w-2/3 rounded-xl bg-emerald-700 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Зберегти зміни
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
