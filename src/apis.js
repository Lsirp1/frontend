// src/apis.js
// Strapi v4 API wrapper for ETS Web App
//
// Features:
//  - auto inject JWT if present
//  - clean baseURL config
//  - unified GET / POST / PUT / DELETE helpers
//  - error-safe responses
//  - auto logout on 401

import axios from "axios";

// ------------------------------------------------------------
// CONFIG: adapt to your actual Strapi URL
// ------------------------------------------------------------
const API_BASE_URL = process.env.REACT_APP_STRAPI_URL || "http://localhost:1337/api";

// ------------------------------------------------------------
// TOKEN HANDLING
// ------------------------------------------------------------
export function getToken() {
  return localStorage.getItem("jwt") || sessionStorage.getItem("jwt") || null;
}

export function setToken(token, persistent = true) {
  if (persistent) localStorage.setItem("jwt", token);
  else sessionStorage.setItem("jwt", token);
}

export function clearToken() {
  localStorage.removeItem("jwt");
  sessionStorage.removeItem("jwt");
}

export function clearUserData() {
  clearToken();
  localStorage.removeItem('ivvUser');
  sessionStorage.removeItem('ivvUser');
}

// ------------------------------------------------------------
// AXIOS INSTANCE
// ------------------------------------------------------------
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Interceptor: attach JWT if available
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor: unify error format + auto logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("Strapi API error:", error);
    
    // Auto logout on 401 Unauthorized
    if (error.response?.status === 401) {
      clearUserData();
      // Optionnel: rediriger vers la page d'accueil
      // window.location.href = '/';
    }
    
    return Promise.reject(
      error.response?.data?.error?.message ||
        error.message ||
        "API request error"
    );
  }
);

// ------------------------------------------------------------
// GENERIC WRAPPER
// ------------------------------------------------------------
const API = {
  // GET -------------------------------------------------------
  async get(url, config = {}) {
    return api.get(url, config);
  },

  // POST ------------------------------------------------------
  async post(url, body = {}, config = {}) {
    return api.post(url, body, config);
  },

  // PUT -------------------------------------------------------
  async put(url, body = {}, config = {}) {
    return api.put(url, body, config);
  },

  // DELETE ----------------------------------------------------
  async delete(url, config = {}) {
    return api.delete(url, config);
  },

  // AUTH ------------------------------------------------------
  async login(identifier, password) {
    const res = await api.post("/auth/local", {
      identifier,
      password,
    });

    if (res.data && res.data.jwt) {
      setToken(res.data.jwt);
    }

    return res.data;
  },

  async logout() {
    clearUserData(); // Nettoyer toutes les données
  },

  // USERS -----------------------------------------------------
  async getCurrentUser() {
    return api.get("/users/me?populate=*");
  },

  // REPORTS ---------------------------------------------------
  async getProjectReports(projectId, lockedOnly = false) {
    const filters = lockedOnly
      ? `filters[locked][$eq]=true`
      : `filters[locked][$ne]=null`;

    return api.get(
      `/reports?filters[project][id][$eq]=${projectId}&${filters}&sort=report_month:desc&populate=*`
    );
  },

  async getLatestLockedReport(projectId) {
    return api.get(
      `/reports?filters[project][id][$eq]=${projectId}&filters[locked][$eq]=true&sort=report_month:desc&pagination[limit]=1&populate=*`
    );
  },

  async createReport(data) {
    return api.post("/reports", { data });
  },

  async updateReport(id, data) {
    return api.put(`/reports/${id}`, { data });
  },

  async deleteReport(id) {
    return api.delete(`/reports/${id}`);
  },

  // PROJECTS --------------------------------------------------
  async getProjectByDocumentId(documentId) {
    return api.get(`/projects/${documentId}?populate=*`);
  },

  async getLatestLockedReportByDocumentId(documentId) {
    return api.get(
      `/reports?filters[project][documentId][$eq]=${documentId}&filters[locked][$eq]=true&sort=report_month:desc&pagination[limit]=1&populate=*`
    );
  },
};

export default API;