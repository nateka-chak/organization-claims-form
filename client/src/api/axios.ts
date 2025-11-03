// src/api/axios.ts
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://197.232.14.151:6688/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export default api;
