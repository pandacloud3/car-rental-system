import { useEffect, useState } from 'react';
import { Calendar, Car, CheckCircle2, Filter, LogIn, ShieldCheck, X } from 'lucide-react';
import { api, formatMoney } from '../api/api';

const CAR_TYPES = ['', 'Седан', 'Кросовер', 'Хетчбек', 'Бізнес', 'Електро'];

const todayISO = () => new Date().toISOString().slice(0, 10);
const addDaysISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export default function CatalogView({ currentClient, onRequireAuth }) {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ car_type: '', brand: '', available: '', sort_by: '' });
  const [brokenImages, setBrokenImages] = useState({});

  const [bookingCar, setBookingCar] = useState(null);
  const [issueDate, setIssueDate] = useState(todayISO());
  const [returnDate, setReturnDate] = useState(addDaysISO(3));
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadCars = async () => {
    setLoading(true);
    try {
      const data = await api.getCars(filters);
      setCars(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCars();
  }, [filters]);

  useEffect(() => {
    if (!bookingCar) return;
    setQuoteError('');
    api
      .calculateQuote({
        car_id: bookingCar.id,
        issue_date: issueDate,
        expected_return_date: returnDate,
      })
      .then(setQuote)
      .catch((err) => {
        setQuote(null);
        setQuoteError(err.message);
      });
  }, [bookingCar, issueDate, returnDate]);

  const handleConfirmRental = async () => {
    if (!currentClient) {
      onRequireAuth();
      return;
    }
    setSubmitting(true);
    setQuoteError('');
    try {
      await api.createRental({
        client_id: currentClient.id,
        car_id: bookingCar.id,
        issue_date: issueDate,
        expected_return_date: returnDate,
      });
      setSuccessMsg(`Прокат ${bookingCar.brand} ${bookingCar.model} оформлено!`);
      setBookingCar(null);
      loadCars();
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      setQuoteError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const availableCount = cars.filter((c) => c.is_available).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#141414] p-6 text-white sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Автопарк Panda<span className="text-emerald-400">Cars</span>
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-stone-300">
              Оберіть автомобіль і дати поїздки — вартість оренди та застава розраховуються автоматично.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center">
              <div className="text-2xl font-bold text-emerald-400">{availableCount}</div>
              <div className="text-xs text-stone-400">Вільних авто</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center">
              <div className="text-2xl font-bold">{cars.length}</div>
              <div className="text-xs text-stone-400">Усього в парку</div>
            </div>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" />
          {successMsg}
        </div>
      )}

      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            placeholder="Пошук за маркою (BMW, Toyota...)"
            value={filters.brand}
            onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
            className="rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
          />
          <select
            value={filters.car_type}
            onChange={(e) => setFilters({ ...filters, car_type: e.target.value })}
            className="rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
          >
            {CAR_TYPES.map((t) => (
              <option key={t} value={t}>
                {t || 'Усі типи кузова'}
              </option>
            ))}
          </select>
          <select
            value={filters.available}
            onChange={(e) => setFilters({ ...filters, available: e.target.value })}
            className="rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
          >
            <option value="">Усі статуси</option>
            <option value="true">Тільки вільні</option>
            <option value="false">Недоступні</option>
          </select>
          <select
            value={filters.sort_by}
            onChange={(e) => setFilters({ ...filters, sort_by: e.target.value })}
            className="rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-[#141414] focus:outline-none"
          >
            <option value="">Сортування за замовчуванням</option>
            <option value="price_asc">Ціна: від дешевших</option>
            <option value="price_desc">Ціна: від дорожчих</option>
            <option value="year_desc">Рік: спочатку новіші</option>
            <option value="year_asc">Рік: спочатку старші</option>
          </select>
          <button
            onClick={() => setFilters({ car_type: '', brand: '', available: '', sort_by: '' })}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            <Filter className="h-4 w-4" /> Скинути
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-stone-500">Завантаження каталогу...</div>
      ) : cars.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-12 text-center text-stone-500">
          За обраними фільтрами автомобілів не знайдено.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => {
            const hasImage = car.image_url && !brokenImages[car.id];
            return (
              <div
                key={car.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:border-stone-400 hover:shadow-md"
              >
                <div>
                  <div className="relative flex h-44 items-center justify-center overflow-hidden bg-stone-100">
                    {hasImage ? (
                      <img
                        src={car.image_url}
                        alt={`${car.brand} ${car.model}`}
                        onError={() => setBrokenImages((prev) => ({ ...prev, [car.id]: true }))}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Car className="h-14 w-14 text-stone-400" />
                    )}
                    <span className="absolute left-3 top-3 rounded-lg bg-[#141414]/85 px-2.5 py-1 text-xs font-semibold text-white">
                      {car.car_type}
                    </span>
                    <span
                      className={`absolute right-3 top-3 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        car.is_available
                          ? 'bg-emerald-700 text-white'
                          : 'bg-stone-700 text-stone-100'
                      }`}
                    >
                      {car.is_available ? 'Вільне' : 'Недоступне'}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-lg font-bold text-[#141414]">
                        {car.brand} {car.model}
                      </h3>
                      <span className="text-sm font-medium text-stone-500">{car.year} р.</span>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-stone-100 pt-3 text-sm">
                      <div className="flex justify-between text-stone-600">
                        <span>Тариф за добу:</span>
                        <span className="font-bold text-[#141414]">{formatMoney(car.daily_rate)}</span>
                      </div>
                      <div className="flex justify-between text-stone-600">
                        <span>Заставна сума:</span>
                        <span className="font-medium text-stone-800">{formatMoney(car.deposit_amount)}</span>
                      </div>
                      <div className="flex justify-between text-xs text-stone-500">
                        <span>Вартість авто:</span>
                        <span>{Number(car.car_value).toLocaleString('uk-UA')} $</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    disabled={!car.is_available}
                    onClick={() => {
                      setBookingCar(car);
                      setIssueDate(todayISO());
                      setReturnDate(addDaysISO(3));
                    }}
                    className={`w-full rounded-xl py-2.5 text-sm font-semibold transition ${
                      car.is_available
                        ? 'bg-[#141414] text-white hover:bg-emerald-700'
                        : 'cursor-not-allowed bg-stone-100 text-stone-400'
                    }`}
                  >
                    {car.is_available ? 'Розрахувати та забронювати' : 'Зараз недоступне'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {bookingCar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#141414]">
                  {bookingCar.brand} {bookingCar.model}
                </h2>
                <p className="text-sm text-stone-500">
                  {bookingCar.year} р. · {bookingCar.car_type} · {formatMoney(bookingCar.daily_rate)}/доба
                </p>
              </div>
              <button
                onClick={() => setBookingCar(null)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-[#141414]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {currentClient ? (
                <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm">
                  <span className="text-stone-500">Клієнт: </span>
                  <span className="font-semibold text-[#141414]">{currentClient.full_name}</span>
                  <span className="text-stone-500"> ({currentClient.phone})</span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                  <span>Ви переглядаєте як Гість. Для оформлення потрібна реєстрація або вхід.</span>
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#141414] px-2.5 py-1.5 font-semibold text-white hover:bg-neutral-800"
                  >
                    <LogIn className="h-3.5 w-3.5" /> Увійти
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-stone-700">
                    <Calendar className="h-3.5 w-3.5" /> Дата видачі
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-stone-700">
                    <Calendar className="h-3.5 w-3.5" /> Очікуване повернення
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {quoteError && (
                <div className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{quoteError}</div>
              )}

              {quote && (
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Застосований тариф:</span>
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">
                      {quote.pricing_strategy}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Тривалість прокату:</span>
                    <span className="font-semibold">{quote.days} дн.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-600">Вартість прокату:</span>
                    <span className="font-semibold">{formatMoney(quote.base_cost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1 text-stone-600">
                      <ShieldCheck className="h-4 w-4 text-emerald-700" /> Застава (повертається):
                    </span>
                    <span className="font-semibold">{formatMoney(quote.deposit_amount)}</span>
                  </div>
                  <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-[#141414]">
                    <span>До сплати при видачі:</span>
                    <span>{formatMoney(quote.total_with_deposit)}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setBookingCar(null)}
                  className="w-1/3 rounded-xl border border-stone-300 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  Скасувати
                </button>
                <button
                  disabled={!quote || submitting}
                  onClick={handleConfirmRental}
                  className="w-2/3 rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:bg-stone-300"
                >
                  {!currentClient
                    ? 'Увійти та оформити прокат'
                    : submitting
                    ? 'Оформлення...'
                    : 'Підтвердити прокат та внести заставу'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
