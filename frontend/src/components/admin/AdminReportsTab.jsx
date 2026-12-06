import { formatMoney } from '../../api/api';

export default function AdminReportsTab({ occupancyReport, financialReport }) {
  if (!occupancyReport || !financialReport) {
    return <div className="py-12 text-center text-stone-500">Завантаження звітів...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Загальна виручка</div>
          <div className="mt-1 text-2xl font-bold text-[#141414]">
            {formatMoney(financialReport.summary.total_revenue)}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Нараховано штрафів</div>
          <div className="mt-1 text-2xl font-bold text-red-600">
            {formatMoney(financialReport.summary.total_fines)}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Активні застави</div>
          <div className="mt-1 text-2xl font-bold text-[#141414]">
            {formatMoney(financialReport.summary.active_deposits)}
          </div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-medium text-stone-500">Зайнятість автопарку</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">
            {occupancyReport.summary.occupancy_rate_percent}% ({occupancyReport.summary.rented_cars}/
            {occupancyReport.summary.total_cars})
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="font-bold text-[#141414]">{occupancyReport.title}</h3>
          <div className="mt-4 space-y-3">
            {occupancyReport.by_type.map((row) => {
              const pct = row.total ? Math.round((row.rented / row.total) * 100) : 0;
              return (
                <div key={row.car_type}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-stone-700">{row.car_type}</span>
                    <span className="text-stone-500">
                      Вільні: {row.available} · Зайняті/ремонт: {row.rented}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div className="h-full rounded-full bg-emerald-700" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="font-bold text-[#141414]">{financialReport.title}</h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs text-stone-500">
                <tr>
                  <th className="pb-2">Авто</th>
                  <th className="pb-2">Угод</th>
                  <th className="pb-2">Дохід</th>
                  <th className="pb-2">Штрафи</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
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
  );
}
