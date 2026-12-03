function getCookie(name) {
    const match = document.cookie.match(new RegExp('(^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[2]) : null;
}

async function ensureCsrfToken() {
    if (!getCookie('XSRF-TOKEN')) {
        await fetch('/api/auth/csrf', { credentials: 'include' });
    }
    return getCookie('XSRF-TOKEN');
}

async function request(path, { method = 'GET', body } = {}) {
    const headers = body ? { 'Content-Type': 'application/json' } : {};

    //secure - attach the CSRF token on any state changing request
    if (method !== 'GET') {
        const token = await ensureCsrfToken();
        if (token) {
            headers['X-XSRF-TOKEN'] = token;
        }
    }

    const response = await fetch(`/api${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'include',
    });

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(data?.message || `Request failed (${response.status})`);
        error.status = response.status;
        throw error;
    }
    return data;
}

export const api = {
    get: (path) => request(path),
    post: (path, body) => request(path, { method: 'POST', body }),
    put: (path, body) => request(path, { method: 'PUT', body }),
    del: (path) => request(path, { method: 'DELETE' }),
};