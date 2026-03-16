import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080'

class ApiClient {
  private async getHeaders(): Promise<HeadersInit> {
    const cookieStore = await cookies()
    const token = cookieStore.get('accessToken')?.value

    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (response.status === 401) {
      redirect('/login')
    }
    if (response.status === 403) {
      throw new Error('Access denied')
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error((error as { message?: string }).message || 'A server error occurred')
    }
    return response.json() as Promise<T>
  }

  async get<T>(path: string): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, { headers })
    return this.handleResponse<T>(response)
  }

  async post<T>(path: string, data: unknown): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    })
    return this.handleResponse<T>(response)
  }

  async put<T>(path: string, data: unknown): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    })
    return this.handleResponse<T>(response)
  }

  async patch<T>(path: string, data: unknown): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(data),
    })
    return this.handleResponse<T>(response)
  }

  async delete<T>(path: string): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'DELETE',
      headers,
    })
    return this.handleResponse<T>(response)
  }
}

export const apiClient = new ApiClient()
