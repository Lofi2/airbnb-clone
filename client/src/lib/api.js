import axios from 'axios'

// Single Axios instance. baseURL '/api' is proxied to the Express server by Vite
// in dev (see vite.config.js). withCredentials sends/receives the httpOnly auth cookie.
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

/** Extract a human-readable message from an Axios error. */
export function errorMessage(err, fallback = 'Something went wrong') {
  return err?.response?.data?.error?.message || err?.message || fallback
}
