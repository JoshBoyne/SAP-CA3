async function request(path, { method = 'GET', body } = {}) {
    const response = await fetch(`/api${path}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'include',
    });
    if(response.status === 204){
        return null;
    }

    const data = await response.json().catch(() => null);

    if(!response.ok){
        const error = new Error(data?.message || `Request failed (${response.status})`);
        error.status = response.status;
        throw error;
    }
    return data;
}

export const api = {
    get: (path) => request(path),
    post: (path, body) => request(path, {method: 'POST', body}),
    put: (path, body) => request(path, {method: 'PUT', body}),
    del: (path) => request(path, {method: 'DELETE',}),
}

