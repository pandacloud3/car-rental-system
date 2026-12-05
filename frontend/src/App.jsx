import { useState } from 'react';
import { CarFront, LogIn, LogOut, Shield, User, X } from 'lucide-react';
import { api } from './api/api';
import CatalogView from './components/CatalogView';
import ClientHistoryView from './components/ClientHistoryView';
import AdminView from './components/AdminView';

const CLIENT_KEY = 'pandacars_client';
const ADMIN_KEY = 'pandacars_admin';

const loadSavedClient = () => {
  try {
    const raw = localStorage.getItem(CLIENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState('catalog');
  const [currentClient, setCurrentClient] = useState(loadSavedClient);
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem(ADMIN_KEY) === 'true');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [loginPhone, setLoginPhone] = useState('');
  const [regForm, setRegForm] = useState({ full_name: '', address: '', phone: '' });
  const [authError, setAuthError] = useState('');

  const saveClient = (client) => {
    setCurrentClient(client);
    if (client) {
      localStorage.setItem(CLIENT_KEY, JSON.stringify(client));
    } else {
      localStorage.removeItem(CLIENT_KEY);
    }
  };

  const handleAdminAuthChange = (status) => {
    setIsAdmin(status);
    if (status) {
      sessionStorage.setItem(ADMIN_KEY, 'true');
    } else {
      sessionStorage.removeItem(ADMIN_KEY);
    }
  };

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthError('');
    setAuthModalOpen(true);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const clients = await api.getClients();
      const found = clients.find((c) => c.phone.trim() === loginPhone.trim());
      if (!found) {
        setAuthError('Клієнта з таким номером не знайдено. Зареєструйтеся у вкладці «Реєстрація».');
        return;
      }
      saveClient(found);
      setLoginPhone('');
      setAuthModalOpen(false);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const created = await api.registerClient(regForm);
      saveClient(created);
      setRegForm({ full_name: '', address: '', phone: '' });
      setAuthModalOpen(false);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <CarFront className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold leading-tight text-slate-900">PandaCars</div>
              <div className="text-xs text-slate-500">Пункт прокату автомобілів</div>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {[
              { id: 'catalog', label: 'Каталог авто', icon: CarFront },
              { id: 'profile', label: 'Мій профіль', icon: User },
              { id: 'admin', label: 'Адмін-панель', icon: Shield },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                  activeTab === id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>

          <div>
            {currentClient ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <User className="h-3.5 w-3.5 text-indigo-600" />
                  {currentClient.full_name}
                </button>
                <button
                  onClick={() => saveClient(null)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  <LogOut className="h-3.5 w-3.5" /> Вийти
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuth('login')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <LogIn className="h-3.5 w-3.5" /> Увійти / Реєстрація
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'catalog' && (
          <CatalogView currentClient={currentClient} onRequireAuth={() => openAuth('register')} />
        )}
        {activeTab === 'profile' && (
          <ClientHistoryView currentClient={currentClient} onRequireAuth={() => openAuth('login')} />
        )}
        {activeTab === 'admin' && (
          <AdminView isAdmin={isAdmin} onAdminAuthChange={handleAdminAuthChange} />
        )}
      </main>

      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {authMode === 'login' ? 'Вхід клієнта' : 'Реєстрація нового клієнта'}
              </h2>
              <button onClick={() => setAuthModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`rounded-lg py-1.5 text-sm font-semibold ${
                  authMode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Вхід
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`rounded-lg py-1.5 text-sm font-semibold ${
                  authMode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Реєстрація
              </button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Номер телефону, вказаний при реєстрації
                  </label>
                  <input
                    required
                    placeholder="+380671234567"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                {authError && <p className="text-xs text-red-600">{authError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Увійти
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">ПІБ</label>
                  <input
                    required
                    placeholder="Іваненко Максим Олегович"
                    value={regForm.full_name}
                    onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Адреса проживання</label>
                  <input
                    required
                    placeholder="м. Львів, вул. Стрийська, 45"
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Телефон</label>
                  <input
                    required
                    placeholder="+380..."
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                {authError && <p className="text-xs text-red-600">{authError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Зареєструватися
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
