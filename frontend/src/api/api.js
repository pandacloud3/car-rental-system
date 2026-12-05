const BASE_URL = 'http://localhost:8000/api/v1';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Помилка запиту (${res.status})`);
  }
  return data;
}

export const api = {
  getCars: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) query.append(k, v);
    });
    const qs = query.toString();
    return request(`/cars${qs ? `?${qs}` : ''}`);
  },
  createCar: (payload) => request('/cars', { method: 'POST', body: JSON.stringify(payload) }),
  updateCar: (id, payload) => request(`/cars/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCar: (id) => request(`/cars/${id}`, { method: 'DELETE' }),

  getClients: () => request('/clients'),
  registerClient: (payload) => request('/clients', { method: 'POST', body: JSON.stringify(payload) }),
  getClientRentals: (clientId) => request(`/clients/${clientId}/rentals`),

  getRentals: () => request('/rentals'),
  calculateQuote: (payload) => request('/rentals/quote', { method: 'POST', body: JSON.stringify(payload) }),
  createRental: (payload) => request('/rentals', { method: 'POST', body: JSON.stringify(payload) }),
  returnCar: (rentalId, payload) =>
    request(`/rentals/${rentalId}/return`, { method: 'POST', body: JSON.stringify(payload) }),

  getOccupancyReport: () => request('/reports/occupancy'),
  getFinancialReport: () => request('/reports/financial'),
};

export const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString('uk-UA', { maximumFractionDigits: 0 })} грн`;