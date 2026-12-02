export class ApiError extends Error {
  constructor(status, data) {
    super((data && (data.detail || data.title)) || 'API error');
    this.name = 'ApiError';
    this.status = status;
    this.data = data || {};
    this.code = this.data.code || null;
  }
}

function query(params) {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      search.set(key, String(value));
    }
  });
  const text = search.toString();
  return text ? '?' + text : '';
}

async function request(path, options) {
  const opts = options || {};
  const headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
    });
  } catch (e) {
    throw new ApiError(0, { title: 'Network error', detail: 'API unreachable' });
  }

  const type = response.headers.get('content-type') || '';
  let data = null;
  if (type.includes('json')) {
    try { data = await response.json(); } catch (e) { data = null; }
  }

  if (!response.ok) {
    throw new ApiError(response.status, data || {});
  }
  return data;
}

export function getUsers(params) {
  return request('/api/users' + query(params));
}

export function getUser(id) {
  return request('/api/users/' + encodeURIComponent(id));
}

export function getBalance(id) {
  return request('/api/users/' + encodeURIComponent(id) + '/balance');
}

export function createUser(payload) {
  return request('/api/users', {
    method: 'POST',
    body: {
      name: payload.name,
      initialBalance: payload.initialBalance,
      currency: 'XOF'
    }
  });
}

export function getUserPayments(id, params) {
  return request('/api/users/' + encodeURIComponent(id) + '/payments' + query(params));
}

export function getPayments(params) {
  return request('/api/payments' + query(params));
}

export function getPayment(reference) {
  return request('/api/payments/' + encodeURIComponent(reference));
}

export function createPayment(payload, idempotencyKey) {
  return request('/api/payments', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: {
      userId: payload.userId,
      amount: payload.amount,
      description: payload.description || null
    }
  });
}
