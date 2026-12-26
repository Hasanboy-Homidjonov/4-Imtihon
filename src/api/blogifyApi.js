const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://blogify-oquvchi.vercel.app';

async function request(endpoint, { method = 'GET', body, token, signal } = {}) {
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token && endpoint !== '/api/auth/login') {
      window.dispatchEvent(new CustomEvent('blogify:unauthorized'));
    }
    const errorMessage =
      data?.message ||
      data?.error ||
      (response.status === 401
        ? 'Login yoki parol noto‘g‘ri (yoki sessiya muddati tugagan)'
        : response.status === 403
          ? 'Sizda ushbu amalni bajarish huquqi yo‘q'
          : response.status === 404
            ? 'Ma’lumot topilmadi'
            : `So‘rovda xatolik yuz berdi (${response.status})`);
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function loginAdmin({ login, password }) {
  return request('/api/auth/login', {
    method: 'POST',
    body: { login: login.trim(), password },
  });
}

export async function fetchPosts(
  { search = '', category = 'all', status = '', page = 1, limit = 9 } = {},
  token = null,
  signal
) {
  const params = new URLSearchParams();
  if (search && search.trim()) params.set('search', search.trim());
  if (category && category !== 'all') params.set('category', category);
  if (status) params.set('status', status);
  if (page) params.set('page', String(page));
  if (limit) params.set('limit', String(limit));

  const query = params.toString();
  return request(`/api/posts${query ? `?${query}` : ''}`, {
    method: 'GET',
    token,
    signal,
  });
}

export async function fetchPostById(id, token = null, signal) {
  return request(`/api/posts/${encodeURIComponent(id)}`, {
    method: 'GET',
    token,
    signal,
  });
}

export async function createPost(postData, token) {
  return request('/api/posts', {
    method: 'POST',
    body: postData,
    token,
  });
}

export async function updatePost(id, postData, token) {
  return request(`/api/posts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: postData,
    token,
  });
}

export async function deletePost(id, token) {
  return request(`/api/posts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export async function fetchCategories(signal) {
  return request('/api/categories', {
    method: 'GET',
    signal,
  });
}

export async function fetchDashboardStats(token, signal) {
  return request('/api/stats', {
    method: 'GET',
    token,
    signal,
  });
}
