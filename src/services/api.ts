import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { getToken } from './token';

const ApiConfig = {
  BaseUrl: 'https://14.design.htmlacademy.pro/six-cities',
  RequestTimeout: 5000,
  TokenHeader: 'X-Token',
} as const;

export const createApi = (): AxiosInstance => {
  const api = axios.create({
    baseURL: ApiConfig.BaseUrl,
    timeout: ApiConfig.RequestTimeout,
  });

  api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers[ApiConfig.TokenHeader] = token;
    }
    return config;
  });

  return api;
};
