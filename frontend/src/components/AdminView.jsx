import { useEffect, useState } from 'react';
import { BarChart3, Car, ClipboardCheck, LogOut, Users } from 'lucide-react';
import { api } from '../api/api';
import AdminRentalsTab from './admin/AdminRentalsTab';
import AdminCarsTab from './admin/AdminCarsTab';
import AdminClientsTab from './admin/AdminClientsTab';
import AdminReportsTab from './admin/AdminReportsTab';

export default function AdminView({ onLogout }) {
  const [subTab, setSubTab] = useState('rentals');
  const [cars, setCars] = useState([]);
  const [clients, setClients] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [occupancyReport, setOccupancyReport] = useState(null);
  const [financialReport, setFinancialReport] = useState(null);
  const [error, setError] = useState('');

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
    loadAll();
  }, []);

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
                  ? 'bg-[#141414] text-white'
                  : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <button
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
        >
          <LogOut className="h-3.5 w-3.5" /> Вийти з адмінки
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {subTab === 'rentals' && (
        <AdminRentalsTab rentals={rentals} onRefresh={loadAll} onError={setError} />
      )}
      {subTab === 'cars' && (
        <AdminCarsTab cars={cars} rentals={rentals} onRefresh={loadAll} onError={setError} />
      )}
      {subTab === 'clients' && <AdminClientsTab clients={clients} rentals={rentals} />}
      {subTab === 'reports' && (
        <AdminReportsTab occupancyReport={occupancyReport} financialReport={financialReport} />
      )}
    </div>
  );
}
