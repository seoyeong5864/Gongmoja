const API_BASE_URL = '/api'

class ApiBrowserClient {
  private async handleResponse<T>(res: Response): Promise<T> {
    if (res.status === 401) {
      window.location.href = '/login'
      throw new Error('Unauthorized')
    }
    if (res.status === 403) {
      throw new Error('Access denied')
    }
    if (!res.ok) {
      const error = await res.json().catch(() => ({}))
      throw new Error((error as { message?: string }).message || 'Request failed')
    }
    return res.json() as Promise<T>
  }

  async get<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      credentials: 'include',
    })
    return this.handleResponse<T>(res)
  }

  async post<T>(path: string, data: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    })
    return this.handleResponse<T>(res)
  }

  async put<T>(path: string, data: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    })
    return this.handleResponse<T>(res)
  }

  async patch<T>(path: string, data: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    })
    return this.handleResponse<T>(res)
  }

  async delete<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    return this.handleResponse<T>(res)
  }
}

export const apiBrowser = new ApiBrowserClient()
