"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/lib/hooks";
import { logout, setCredentials } from "@/lib/store";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (active) dispatch(data?.user ? setCredentials(data.user) : logout());
      })
      .catch(() => {
        if (active) dispatch(logout());
      });
    return () => {
      active = false;
    };
  }, [dispatch]);

  return <>{children}</>;
}
