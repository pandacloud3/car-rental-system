import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  LogIn,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { api, formatMoney } from '../api/api';

const STATUS_BADGE = {
  ACTIVE: { label: 'Активний прокат', cls: 'bg-blue-100 text-blue-800', icon: Clock },
  COMPLETED: { label: 'Завершено успішно', cls: 'bg-emerald-100 text-emerald-800', icon: CheckCircle2 },
  RETURNED_WITH_FINE: { label: 'Повернено зі штрафом', cls: 'bg-red-100 text-red-800', icon: AlertTriangle },
};

export default function ClientHistoryView({ currentClient, onRequireAuth }) {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentClient) {
      setRentals([]);
      return;
    }
    setLoading(true);
    api
      .getClientRentals(currentClient.id)
      .then(setRentals)
      .finally(() => setLoading(false));
  }, [currentClient]);

  if (!currentClient) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <User className="mx-auto h-10 w-10 text-slate-400" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">Особистий кабінет клієнта</h2>
        <p className="mt-1 text-sm text-slate-500">
          Увійдіть або зареєструйтеся, щоб переглядати свій профіль, активні застави та історію звернень.
        </p>
        <button
          onClick={onRequireAuth}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <LogIn className="h-4 w-4" /> Увійти або зареєструватися
        </button>
      </div>
    );
  }

  const activeCount = rentals.filter((r) => r.status === 'ACTIVE').length;
  const totalSpent = rentals.reduce((acc, r) => acc + Number(r.total_cost || 0), 0);
  const totalFines = rentals.reduce(
    (acc, r) => acc + (r.fines || []).reduce((s, f) => s + Number(f.amount || 0), 0),
    0
  );
  const registeredDate = currentClient.created_at
    ? new Date(currentClient.created_at).toLocaleDateString('uk-UA')
    : '—';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
              <User className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{currentClient.full_name}</h2>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> {currentClient.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {currentClient.address}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Клієнт із {registeredDate}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Усього звернень</div>
            <div className="mt-1 text-xl font-bold text-slate-900">{rentals.length}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Активних прокатів</div>
            <div className="mt-1 text-xl font-bold text-indigo-600">{activeCount}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Загальна сума</div>
            <div className="mt-1 text-xl font-bold text-slate-900">{formatMoney(totalSpent)}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Сума штрафів</div>
            <div className="mt-1 text-xl font-bold text-red-600">{formatMoney(totalFines)}</div>
          </div>
        </div>
      </div>

      <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
        <History className="h-5 w-5 text-indigo-600" /> Історія звернень
      </h3>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Завантаження історії...</div>
      ) : rentals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-500">
          У вас ще немає оформлених звернень. Оберіть авто в каталозі.
        </div>
      ) : (
        <div className="space-y-4">
          {rentals.map((r) => {
            const badge = STATUS_BADGE[r.status] || STATUS_BADGE.ACTIVE;
            const Icon = badge.icon;
            return (
              <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Угода #{r.id}
                    </span>
                    <h4 className="text-lg font-bold text-slate-900">
                      {r.car ? `${r.car.brand} ${r.car.model} (${r.car.year})` : `Авто #${r.car_id}`}
                    </h4>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badge.cls}`}>
                    <Icon className="h-3.5 w-3.5" /> {badge.label}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm md:grid-cols-4">
                  <div>
                    <div className="text-xs text-slate-400">Дата видачі</div>
                    <div className="font-medium text-slate-800">{r.issue_date}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Очікуване повернення</div>
                    <div className="font-medium text-slate-800">{r.expected_return_date}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Застава</div>
                    <div className="flex items-center gap-1 font-medium text-slate-800">
                      <ShieldCheck className={`h-4 w-4 ${r.deposit_returned ? 'text-emerald-600' : 'text-amber-500'}`} />
                      {formatMoney(r.deposit_paid)} ({r.deposit_returned ? 'повернуто' : r.status === 'ACTIVE' ? 'внесено' : 'утримано'})
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Підсумкова вартість</div>
                    <div className="font-bold text-slate-900">{formatMoney(r.total_cost)}</div>
                  </div>
                </div>

                {r.fines && r.fines.length > 0 && (
                  <div className="mt-4 rounded-xl border border-red-100 bg-red-50/70 p-3">
                    <div className="text-xs font-bold uppercase text-red-700">Нараховані штрафи:</div>
                    <ul className="mt-1 space-y-1 text-sm text-red-800">
                      {r.fines.map((f) => (
                        <li key={f.id} className="flex justify-between">
                          <span>{f.reason}</span>
                          <span className="font-semibold">+{formatMoney(f.amount)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
