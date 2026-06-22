"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { LockKeyhole, LogOut } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { Button, Field, Input } from "@/components/ui";

type AdminProfile = {
  id: string;
  nombre?: string;
  email?: string;
};

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), ms);
    promise
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        window.clearTimeout(timer);
        reject(error);
      });
  });
}

export function AdminAuth({
  children,
  description
}: {
  children: ReactNode;
  description: string;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (!supabase) {
      setError("Supabase no está configurado.");
      setLoading(false);
      return;
    }

    checkSession().catch((sessionError) => {
      if (!mounted) return;
      console.error("No se pudo confirmar la sesión con Supabase.", sessionError);
      setError("No se pudo confirmar la sesión con Supabase. Intenta entrar otra vez.");
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        await loadProfile(sessionUser);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };

    async function checkSession() {
      const { data } = await withTimeout(
        supabase.auth.getSession(),
        6000,
        "Supabase tardó demasiado en confirmar la sesión."
      );
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        await loadProfile(sessionUser);
      }
      if (mounted) setLoading(false);
    }
  }, []);

  async function loadProfile(authUser: User) {
    if (!supabase) return;
    const profileResult = await withTimeout<any>(
      Promise.resolve(
        supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .maybeSingle()
      ),
      6000,
      "Supabase tardó demasiado en cargar el perfil."
    );
    const { data, error: profileError } = profileResult;

    if (profileError) {
      console.error("No se pudo cargar el perfil.", profileError);
      setError(profileError.message);
      return;
    }

    if (!data) {
      const profile = {
        id: authUser.id,
        nombre: authUser.user_metadata?.nombre ?? authUser.email?.split("@")[0] ?? "Usuario"
      };
      setProfile(profile as AdminProfile);
      return;
    }

    setError("");
    setProfile(data as AdminProfile);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setSubmitting(true);
    setError("");

    const credentials = { email: email.trim(), password };
    const { data, error: authError } = mode === "signup"
      ? await supabase.auth.signUp({
          ...credentials,
          options: { data: { nombre: name.trim() || email.trim().split("@")[0] } }
        })
      : await supabase.auth.signInWithPassword(credentials);

    if (authError || !data.user) {
      const message = authError?.message ?? "No se pudo autenticar la cuenta.";
      console.error("Error de autenticación Supabase.", authError);
      setError(message);
      setSubmitting(false);
      return;
    }

    await loadProfile(data.user);
    setSubmitting(false);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }

  function clearStuckSession() {
    supabase.auth.signOut().finally(() => {
      setUser(null);
      setProfile(null);
      setLoading(false);
      setError("");
    });
  }

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-smoke px-4 py-10">
        <div className="text-center">
          <p className="text-sm font-semibold text-steel/70">Revisando acceso...</p>
          <button
            type="button"
            className="mt-4 text-sm font-semibold text-steel underline"
            onClick={clearStuckSession}
          >
            Volver al inicio de sesión
          </button>
        </div>
      </main>
    );
  }

  if (user && profile) {
    return (
      <main>
        <div className="flex items-center justify-between gap-3 border-b border-black/10 bg-white px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-ink">{profile.nombre}</p>
            <p className="text-xs uppercase text-steel/60">admin</p>
          </div>
          <Button type="button" variant="ghost" onClick={signOut} className="px-3">
            <LogOut size={16} />
            Salir
          </Button>
        </div>
        {children}
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-smoke px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg bg-white p-6 shadow-premium">
        <div className="grid size-12 place-items-center rounded-md bg-ink text-gold">
          <LockKeyhole size={23} />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-ink">Panel admin</h1>
        <p className="mt-2 text-sm leading-6 text-steel/70">{description}</p>
        <div className="mt-6 grid gap-4">
          {mode === "signup" ? (
            <Field label="Nombre">
              <Input
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                placeholder="Administrador"
                autoComplete="name"
              />
            </Field>
          ) : null}
          <Field label="Correo">
            <Input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              placeholder="admin@genuinos.mx"
              autoComplete="email"
            />
          </Field>
          <Field label="Contraseña">
            <Input
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Contraseña"
              autoComplete="current-password"
            />
          </Field>
        </div>
        {error ? <p className="mt-3 text-sm font-medium text-red-700">{error}</p> : null}
        <Button type="submit" className="mt-6 w-full" disabled={submitting}>
          {submitting ? "Procesando..." : mode === "signup" ? "Crear cuenta" : "Entrar"}
        </Button>
        <button
          type="button"
          className="mt-4 w-full text-center text-sm font-semibold text-steel hover:text-ink"
          onClick={() => {
            setMode((current) => current === "login" ? "signup" : "login");
            setError("");
          }}
        >
          {mode === "signup" ? "Ya tengo cuenta" : "Crear cuenta nueva"}
        </button>
      </form>
    </main>
  );
}
