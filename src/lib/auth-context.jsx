"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext(null);

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setLoading(false);
        return data.user;
      }

      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      setUser(null);
      setLoading(false);
      return null;
    } catch {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      setUser(null);
      setLoading(false);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitialUser = async () => {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!active) return;

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("auth_user");
          setUser(null);
        }
      } catch {
        if (!active) return;
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
        setUser(null);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadInitialUser();

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Login failed");
    }

    if (data.token) {
      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("auth_user", JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  };

  const startLoginMfaSetup = async (mfaToken) => {
    const res = await fetch(`${API_BASE}/auth/mfa/start-login-setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mfaToken }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not start authenticator setup.");
    return data;
  };

  const finishMfaLogin = async (endpoint, mfaToken, code) => {
    const res = await fetch(`${API_BASE}/auth/mfa/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mfaToken, code }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Authenticator verification failed.");
    localStorage.setItem("auth_token", data.token);
    localStorage.setItem("auth_user", JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const verifyMfaLogin = (mfaToken, code) =>
    finishMfaLogin("verify-login", mfaToken, code);

  const completeMfaSetupLogin = (mfaToken, code) =>
    finishMfaLogin("complete-login-setup", mfaToken, code);

  const register = async (userData) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(userData),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Registration failed");
    }

    localStorage.setItem("auth_token", data.token);
    localStorage.setItem("auth_user", JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    startLoginMfaSetup,
    verifyMfaLogin,
    completeMfaSetupLogin,
    register,
    logout,
    refetch: fetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}