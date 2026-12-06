import { useEffect, useState } from 'react';
import {
  BarChart3,
  Car,
  ClipboardCheck,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api, formatMoney } from '../api/api';

const todayISO = () => new Date().toISOString().slice(0, 10);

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

export default function AdminView({ isAdmin, onAdminAuthChange }) {
  const [adminLogin, setAdminLogin] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [subTab, setSubTab] = useState('rentals');
  const [cars, setCars] = useState([]);
  const [clients, setClients] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [occupancyReport, setOccupancyReport] = useState(null);
  const [financialReport, setFinancialReport] = useState(null);
  const [error, setError] = useState('');

  const [newCar, setNewCar] = useState(EMPTY_CAR);
  const [editCar, setEditCar] = useState(null);

  const [returnModal, setReturnModal] = useState(null);
  const [actualDate, setActualDate] = useState(todayISO());
  const [damageFines, setDamageFines] = useState([]);
  const [sendToRepair, setSendToRepair] = useState(false);

  const loadAll = async () => {
    setError('');
    try {
      const [carsData, clientsData, rentalsData, occData, finData] = await Promise.all([
        api.getCars(),
        api.getClients(),
        api.getRentals(),
        api.getOccupancyReport(),
        api.getFinancialReport(),
      ]);
      setCars(carsData);
      setClients(clientsData);
      setRentals(rentalsData);
      setOccupancyReport(occData);
      setFinancialReport(finData);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (isAdmin) loadAll();
  }, [isAdmin]);

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    if (adminLogin.trim() === 'admin' && adminPass === 'admin123') {
      setLoginError('');
      setAdminLogin('');
      setAdminPass('');
      onAdminAuthChange(true);
    } else {
      setLoginError('Невірний логін або пароль адміністратора.');
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-center text-xl font-bold text-slate-900">Вхід для адміністратора</h2>
        <p className="mt-1 text-center text-sm text-slate-500">
          Доступ до керування автопарком, повернень і фінансових звітів захищено.
        </p>

        <form onSubmit={handleAdminSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Логін</label>
            <input
              required
              placeholder="admin"
              value={adminLogin}
              onChange={(e) => setAdminLogin(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Пароль</label>
            <input
              required
              type="password"
              placeholder="••••••••"
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          {loginError && <p className="text-xs text-red-600">{loginError}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Увійти в адмін-панель
          </button>
        </form>
      </div>
    );
  }

  const handleAddCar = async (e) => {
    e.preventDefault();
    setError('');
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
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditCarSubmit = async (e) => {
    e.preventDefault();
    setError('');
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
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCar = async (carId) => {
    setError('');
    try {
      await api.deleteCar(carId);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReturnSubmit = async () => {
    setError('');
    try {
      const validFines = damageFines
        .filter((f) => f.reason.trim() && Number(f.amount) > 0)
        .map((f) => ({ reason: f.reason.trim(), amount: Number(f.amount) }));

      await api.returnCar(returnModal.id, {
        actual_return_date: actualDate,
        damage_fines: validFines,
        send_to_repair: sendToRepair,
      });
      setReturnModal(null);
      setDamageFines([]);
      setSendToRepair(false);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'rentals', label: 'Угоди та повернення', icon: ClipboardCheck },
            { id: 'cars', label: 'Автопарк', icon: Car },
            { id: 'clients', label: 'Клієнти', icon: Users },
            { id: 'reports', label: 'Аналітичні звіти', icon: BarChart3 },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                subTab === id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <button
          onClick={() => onAdminAuthChange(false)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="h-3.5 w-3.5" /> Вийти з адмінки
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {subTab === 'rentals' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Клієнт</th>
                  <th className="px-4 py-3">Автомобіль</th>
                  <th className="px-4 py-3">Період</th>
                  <th className="px-4 py-3">Застава</th>
                  <th className="px-4 py-3">Разом</th>
                  <th className="px-4 py-3">Статус</th>
                  <th className="px-4 py-3 text-right">Дія</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rentals.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                      Ще немає оформлених угод прокату.
                    </td>
                  </tr>
                ) : (
                  rentals.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-semibold">#{r.id}</td>
                      <td className="px-4 py-3">{r.client?.full_name || `Клієнт #${r.client_id}`}</td>
                      <td className="px-4 py-3 font-medium">
                        {r.car ? `${r.car.brand} ${r.car.model}` : `Авто #${r.car_id}`}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {r.issue_date} → {r.expected_return_date}
                        {r.actual_return_date && (
                          <div className="text-slate-400">Факт: {r.actual_return_date}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {formatMoney(r.deposit_paid)}
                        <div className={r.deposit_returned ? 'text-emerald-600' : 'text-amber-600'}>
                          {r.deposit_returned ? 'Повернуто' : r.status === 'ACTIVE' ? 'Внесено' : 'Утримано'}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-bold">{formatMoney(r.total_cost)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            r.status === 'ACTIVE'
                              ? 'bg-blue-100 text-blue-800'
                              : r.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {r.status === 'ACTIVE' && (
                          <button
                            onClick={() => {
                              setReturnModal(r);
                              setActualDate(todayISO());
                              setDamageFines([]);
                              setSendToRepair(false);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Оформити повернення
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'cars' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddCar}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
          >
            <h3 className="font-bold text-slate-900">Додати автомобіль в автопарк</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Марка</label>
                <input
                  required
                  placeholder="напр. Audi"
                  value={newCar.brand}
                  onChange={(e) => setNewCar({ ...newCar, brand: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Модель</label>
                <input
                  required
                  placeholder="напр. Q7"
                  value={newCar.model}
                  onChange={(e) => setNewCar({ ...newCar, model: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Тип кузова</label>
                <select
                  value={newCar.car_type}
                  onChange={(e) => setNewCar({ ...newCar, car_type: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {['Седан', 'Кросовер', 'Хетчбек', 'Бізнес', 'Електро'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Рік випуску</label>
                <input
                  required
                  type="number"
                  min="1990"
                  max="2030"
                  placeholder="напр. 2024"
                  value={newCar.year}
                  onChange={(e) => setNewCar({ ...newCar, year: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Вартість авто ($)</label>
                <input
                  required
                  type="number"
                  min="1"
                  placeholder="напр. 35000"
                  value={newCar.car_value}
                  onChange={(e) => setNewCar({ ...newCar, car_value: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Ціна прокату за добу (грн)</label>
                <input
                  required
                  type="number"
                  min="1"
                  placeholder="напр. 2200"
                  value={newCar.daily_rate}
                  onChange={(e) => setNewCar({ ...newCar, daily_rate: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Заставна сума (грн)</label>
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="напр. 10000"
                  value={newCar.deposit_amount}
                  onChange={(e) => setNewCar({ ...newCar, deposit_amount: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Фото авто (URL, опціонально)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={newCar.image_url}
                  onChange={(e) => setNewCar({ ...newCar, image_url: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" /> Додати авто
              </button>
            </div>
          </form>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Авто</th>
                  <th className="px-4 py-3">Тип / Рік</th>
                  <th className="px-4 py-3">Тариф / доба</th>
                  <th className="px-4 py-3">Застава</th>
                  <th className="px-4 py-3">Статус</th>
                  <th className="px-4 py-3 text-right">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cars.map((car) => {
                  const hasActiveRental = rentals.some((r) => r.car_id === car.id && r.status === 'ACTIVE');
                  return (
                    <tr key={car.id}>
                      <td className="px-4 py-3 font-semibold">{car.brand} {car.model}</td>
                      <td className="px-4 py-3 text-slate-600">{car.car_type}, {car.year}</td>
                      <td className="px-4 py-3 font-medium">{formatMoney(car.daily_rate)}</td>
                      <td className="px-4 py-3">{formatMoney(car.deposit_amount)}</td>
                      <td className="px-4 py-3">
                        {car.is_available ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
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
                              onClick={() => api.updateCar(car.id, { is_available: true }).then(loadAll)}
                              className="rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-emerald-700"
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
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                            title="Редагувати авто"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCar(car.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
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
        </div>
      )}

      {subTab === 'clients' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">ПІБ</th>
                  <th className="px-4 py-3">Телефон</th>
                  <th className="px-4 py-3">Адреса</th>
                  <th className="px-4 py-3">Дата реєстрації</th>
                  <th className="px-4 py-3 text-right">Угод</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.map((cl) => {
                  const count = rentals.filter((r) => r.client_id === cl.id).length;
                  return (
                    <tr key={cl.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-semibold">#{cl.id}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{cl.full_name}</td>
                      <td className="px-4 py-3 text-slate-600">{cl.phone}</td>
                      <td className="px-4 py-3 text-slate-600">{cl.address}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(cl.created_at).toLocaleDateString('uk-UA')}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">{count}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'reports' && occupancyReport && financialReport && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Загальна виручка</div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {formatMoney(financialReport.summary.total_revenue)}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Нараховано штрафів</div>
              <div className="mt-1 text-2xl font-bold text-red-600">
                {formatMoney(financialReport.summary.total_fines)}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Активні застави</div>
              <div className="mt-1 text-2xl font-bold text-indigo-600">
                {formatMoney(financialReport.summary.active_deposits)}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-medium text-slate-500">Зайнятість автопарку</div>
              <div className="mt-1 text-2xl font-bold text-emerald-600">
                {occupancyReport.summary.occupancy_rate_percent}% ({occupancyReport.summary.rented_cars}/{occupancyReport.summary.total_cars})
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">{occupancyReport.title}</h3>
              <div className="mt-4 space-y-3">
                {occupancyReport.by_type.map((row) => {
                  const pct = row.total ? Math.round((row.rented / row.total) * 100) : 0;
                  return (
                    <div key={row.car_type}>
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-slate-700">{row.car_type}</span>
                        <span className="text-slate-500">
                          Вільні: {row.available} · У прокаті: {row.rented}
                        </span>
                      </div>
                      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">{financialReport.title}</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="pb-2">Авто</th>
                      <th className="pb-2">Угод</th>
                      <th className="pb-2">Дохід</th>
                      <th className="pb-2">Штрафи</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {financialReport.cars.map((c) => (
                      <tr key={c.car_id}>
                        <td className="py-2 font-medium">{c.name}</td>
                        <td className="py-2">{c.rentals_count}</td>
                        <td className="py-2 font-semibold text-emerald-700">{formatMoney(c.total_revenue)}</td>
                        <td className="py-2 text-red-600">{formatMoney(c.total_fines)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {editCar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <form onSubmit={handleEditCarSubmit} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Редагувати: {editCar.brand} {editCar.model}
              </h3>
              <button type="button" onClick={() => setEditCar(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Марка</label>
                <input
                  required
                  value={editCar.brand}
                  onChange={(e) => setEditCar({ ...editCar, brand: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Модель</label>
                <input
                  required
                  value={editCar.model}
                  onChange={(e) => setEditCar({ ...editCar, model: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Тариф за добу (грн)</label>
                <input
                  required
                  type="number"
                  value={editCar.daily_rate}
                  onChange={(e) => setEditCar({ ...editCar, daily_rate: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Застава (грн)</label>
                <input
                  required
                  type="number"
                  value={editCar.deposit_amount}
                  onChange={(e) => setEditCar({ ...editCar, deposit_amount: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-600">Посилання на фото авто (URL)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={editCar.image_url}
                  onChange={(e) => setEditCar({ ...editCar, image_url: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditCar(null)}
                className="w-1/3 rounded-xl border border-slate-300 py-2 text-sm font-medium text-slate-700"
              >
                Скасувати
              </button>
              <button
                type="submit"
                className="w-2/3 rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Зберегти зміни
              </button>
            </div>
          </form>
        </div>
      )}

      {returnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Оформлення повернення (Угода #{returnModal.id})
                </h3>
                <p className="text-sm text-slate-500">
                  Очікувана дата: {returnModal.expected_return_date} · Застава: {formatMoney(returnModal.deposit_paid)}
                </p>
              </div>
              <button onClick={() => setReturnModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Фактична дата повернення</label>
              <input
                type="date"
                value={actualDate}
                onChange={(e) => setActualDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              {actualDate > returnModal.expected_return_date && (
                <p className="mt-1 text-xs font-medium text-amber-700">
                  Увага: прострочення повернення — автоматично нарахується штраф за кожен прострочений день.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Штрафи за пошкодження / неналежний вигляд</span>
                <button
                  type="button"
                  onClick={() => setDamageFines([...damageFines, { reason: '', amount: '' }])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600"
                >
                  <Plus className="h-3.5 w-3.5" /> Додати штраф
                </button>
              </div>

              {damageFines.map((fine, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    placeholder="Причина (напр. подряпина бампера)"
                    value={fine.reason}
                    onChange={(e) => {
                      const next = [...damageFines];
                      next[idx].reason = e.target.value;
                      setDamageFines(next);
                    }}
                    className="w-2/3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Сума (грн)"
                    value={fine.amount}
                    onChange={(e) => {
                      const next = [...damageFines];
                      next[idx].amount = e.target.value;
                      setDamageFines(next);
                    }}
                    className="w-1/3 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
              ))}
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-sm text-amber-900">
              <input
                type="checkbox"
                checked={sendToRepair}
                onChange={(e) => setSendToRepair(e.target.checked)}
                className="h-4 w-4 rounded border-amber-400"
              />
              <span>Відправити авто на ремонт (не повертати в каталог)</span>
            </label>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setReturnModal(null)}
                className="w-1/3 rounded-xl border border-slate-300 py-2 text-sm font-medium text-slate-700"
              >
                Скасувати
              </button>
              <button
                onClick={handleReturnSubmit}
                className="w-2/3 rounded-xl bg-slate-900 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Завершити прокат
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}