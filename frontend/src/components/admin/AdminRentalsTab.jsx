import { useState } from 'react';
import { Plus, RotateCcw, X } from 'lucide-react';
import { api, formatMoney } from '../../api/api';

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function AdminRentalsTab({ rentals, onRefresh, onError }) {
  const [returnModal, setReturnModal] = useState(null);
  const [actualDate, setActualDate] = useState(todayISO());
  const [damageFines, setDamageFines] = useState([]);
  const [sendToRepair, setSendToRepair] = useState(false);

  const handleReturnSubmit = async () => {
    onError('');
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
      onRefresh();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500">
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
            <tbody className="divide-y divide-stone-100">
              {rentals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-stone-400">
                    Ще немає оформлених угод прокату.
                  </td>
                </tr>
              ) : (
                rentals.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3 font-semibold">#{r.id}</td>
                    <td className="px-4 py-3">{r.client?.full_name || `Клієнт #${r.client_id}`}</td>
                    <td className="px-4 py-3 font-medium">
                      {r.car ? `${r.car.brand} ${r.car.model}` : `Авто #${r.car_id}`}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-600">
                      {r.issue_date} → {r.expected_return_date}
                      {r.actual_return_date && (
                        <div className="text-stone-400">Факт: {r.actual_return_date}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {formatMoney(r.deposit_paid)}
                      <div className={r.deposit_returned ? 'text-emerald-700' : 'text-amber-700'}>
                        {r.deposit_returned ? 'Повернуто' : r.status === 'ACTIVE' ? 'Внесено' : 'Утримано'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold">{formatMoney(r.total_cost)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          r.status === 'ACTIVE'
                            ? 'bg-[#141414] text-white'
                            : r.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-900'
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
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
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

      {returnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#141414]">
                  Оформлення повернення (Угода #{returnModal.id})
                </h3>
                <p className="text-sm text-stone-500">
                  Очікувана дата: {returnModal.expected_return_date} · Застава: {formatMoney(returnModal.deposit_paid)}
                </p>
              </div>
              <button onClick={() => setReturnModal(null)} className="text-stone-400 hover:text-[#141414]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Фактична дата повернення</label>
              <input
                type="date"
                value={actualDate}
                onChange={(e) => setActualDate(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              {actualDate > returnModal.expected_return_date && (
                <p className="mt-1 text-xs font-medium text-amber-700">
                  Увага: прострочення повернення — автоматично нарахується штраф за кожен прострочений день.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-stone-700">Штрафи за пошкодження / неналежний вигляд</span>
                <button
                  type="button"
                  onClick={() => setDamageFines([...damageFines, { reason: '', amount: '' }])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700"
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
                    className="w-2/3 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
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
                    className="w-1/3 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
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
                className="w-1/3 rounded-xl border border-stone-300 py-2 text-sm font-medium text-stone-700"
              >
                Скасувати
              </button>
              <button
                onClick={handleReturnSubmit}
                className="w-2/3 rounded-xl bg-[#141414] py-2 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                Завершити прокат
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
