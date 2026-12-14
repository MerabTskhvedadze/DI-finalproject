import axios from 'axios';
import { mockAdapter } from '../mocks/adapter';

export const public_axios = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  adapter: mockAdapter,
});
