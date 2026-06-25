import axios from "axios";

const client = axios.create({
  baseURL: "http://127.0.0.1:8000/api/v1",
});

client.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("signal_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default client;