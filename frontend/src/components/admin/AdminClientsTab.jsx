export default function AdminClientsTab({ clients, rentals }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">ПІБ</th>
              <th className="px-4 py-3">Телефон</th>
              <th className="px-4 py-3">Адреса</th>
              <th className="px-4 py-3">Дата реєстрації</th>
              <th className="px-4 py-3 text-right">Угод</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {clients.map((cl) => {
              const count = rentals.filter((r) => r.client_id === cl.id).length;
              return (
                <tr key={cl.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3 font-semibold">#{cl.id}</td>
                  <td className="px-4 py-3 font-medium text-[#141414]">{cl.full_name}</td>
                  <td className="px-4 py-3 text-stone-600">{cl.phone}</td>
                  <td className="px-4 py-3 text-stone-600">{cl.address}</td>
                  <td className="px-4 py-3 text-xs text-stone-500">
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
  );
}
