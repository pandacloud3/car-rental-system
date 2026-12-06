import { useState } from 'react';
import { CarFront, Lock, LogIn, LogOut, Shield, User, X } from 'lucide-react';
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
  const [adminLogin, setAdminLogin] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [authError, setAuthError] = useState('');

  const saveClient = (client) => {
    setCurrentClient(client);
    if (client) {
      localStorage.setItem(CLIENT_KEY, JSON.stringify(client));
    } else {
      localStorage.removeItem(CLIENT_KEY);
      if (activeTab === 'profile') setActiveTab('catalog');
    }
  };

  const setAdminStatus = (status) => {
    setIsAdmin(status);
    if (status) {
      sessionStorage.setItem(ADMIN_KEY, 'true');
      setActiveTab('admin');
    } else {
      sessionStorage.removeItem(ADMIN_KEY);
      setActiveTab('catalog');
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
        setAuthError('Клієнта з таким номером не знайдено. Перейдіть у вкладку «Реєстрація».');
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

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminLogin.trim() === 'admin' && adminPass === 'admin123') {
      setAdminLogin('');
      setAdminPass('');
      setAuthError('');
      setAuthModalOpen(false);
      setAdminStatus(true);
    } else {
      setAuthError('Невірний логін або пароль адміністратора.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F4F0] text-[#141414]">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <button
            onClick={() => setActiveTab('catalog')}
            className="flex items-center gap-3 text-left transition hover:opacity-85"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141414] text-white">
              <CarFront className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-extrabold tracking-tight text-[#141414]">
                Panda<span className="text-emerald-700">Cars</span>
              </div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
                Прокат авто · Львів
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2.5">
            {activeTab !== 'catalog' && (
              <button
                onClick={() => setActiveTab('catalog')}
                className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              >
                Каталог авто
              </button>
            )}

            {isAdmin && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    activeTab === 'admin'
                      ? 'bg-[#141414] text-white'
                      : 'border border-stone-300 bg-stone-100 text-[#141414] hover:bg-stone-200'
                  }`}
                >
                  <Shield className="h-3.5 w-3.5 text-emerald-500" /> Адмін-панель
                </button>
                <button
                  onClick={() => setAdminStatus(false)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
                  title="Вийти з режиму адміністратора"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {!isAdmin && currentClient && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    activeTab === 'profile'
                      ? 'bg-[#141414] text-white'
                      : 'border border-stone-200 bg-stone-100 text-[#141414] hover:bg-stone-200'
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  {currentClient.full_name}
                </button>
                <button
                  onClick={() => saveClient(null)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
                  title="Вийти з профілю"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {!isAdmin && !currentClient && (
              <button
                onClick={() => openAuth('login')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                <LogIn className="h-3.5 w-3.5" /> Увійти
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">
        {activeTab === 'catalog' && (
          <CatalogView currentClient={currentClient} onRequireAuth={() => openAuth('register')} />
        )}
        {activeTab === 'profile' && (
          <ClientHistoryView currentClient={currentClient} onRequireAuth={() => openAuth('login')} />
        )}
        {activeTab === 'admin' && isAdmin && (
          <AdminView onLogout={() => setAdminStatus(false)} />
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-stone-500 sm:px-6">
          <span>© 2026 PandaCars · Система обліку пункту прокату автомобілів</span>
          {!isAdmin && (
            <button
              onClick={() => openAuth('admin')}
              className="inline-flex items-center gap-1 text-stone-400 transition hover:text-[#141414]"
            >
              <Lock className="h-3 w-3" /> Вхід для персоналу
            </button>
          )}
        </div>
      </footer>

      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#141414]">
                {authMode === 'login'
                  ? 'Вхід клієнта'
                  : authMode === 'register'
                  ? 'Реєстрація нового клієнта'
                  : 'Вхід для персоналу'}
              </h2>
              <button onClick={() => setAuthModalOpen(false)} className="text-stone-400 hover:text-[#141414]">
                <X className="h-5 w-5" />
              </button>
            </div>

            {authMode !== 'admin' && (
              <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className={`rounded-lg py-1.5 text-sm font-semibold ${
                    authMode === 'login' ? 'bg-white text-[#141414] shadow-xs' : 'text-stone-600'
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
                    authMode === 'register' ? 'bg-white text-[#141414] shadow-xs' : 'text-stone-600'
                  }`}
                >
                  Реєстрація
                </button>
              </div>
            )}

            {authMode === 'login' && (
              <form onSubmit={handleLogin} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">
                    Номер телефону, вказаний при реєстрації
                  </label>
                  <input
                    required
                    placeholder="+380671234567"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
                  />
                </div>
                {authError && <p className="text-xs text-red-600">{authError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#141414] py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
                >
                  Увійти
                </button>
                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('admin');
                      setAuthError('');
                    }}
                    className="text-xs text-stone-400 hover:text-[#141414]"
                  >
                    Вхід для менеджера прокату
                  </button>
                </div>
              </form>
            )}

            {authMode === 'register' && (
              <form onSubmit={handleRegister} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">ПІБ</label>
                  <input
                    required
                    placeholder="Іваненко Максим Олегович"
                    value={regForm.full_name}
                    onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">Адреса проживання</label>
                  <input
                    required
                    placeholder="м. Львів, вул. Стрийська, 45"
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">Телефон</label>
                  <input
                    required
                    placeholder="+380..."
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
                  />
                </div>
                {authError && <p className="text-xs text-red-600">{authError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Зареєструватися
                </button>
              </form>
            )}

            {authMode === 'admin' && (
              <form onSubmit={handleAdminLogin} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">Логін адміністратора</label>
                  <input
                    required
                    placeholder="admin"
                    value={adminLogin}
                    onChange={(e) => setAdminLogin(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-600">Пароль</label>
                  <input
                    required
                    type="password"
                    placeholder="••••••••"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
                  />
                </div>
                {authError && <p className="text-xs text-red-600">{authError}</p>}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#141414] py-2.5 text-sm font-semibold text-white hover:bg-neutral-800"
                >
                  Увійти в адмін-панель
                </button>
                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                    }}
                    className="text-xs text-stone-500 hover:text-[#141414]"
                  >
                    ← Повернутися до входу клієнта
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
