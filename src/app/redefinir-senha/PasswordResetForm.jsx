"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaCheckCircle, FaEye, FaEyeSlash, FaLock } from "react-icons/fa";

import { createClient } from "@/lib/supabase/client";

function validatePassword(password) {
  if (password.length < 12) return "Use pelo menos 12 caracteres.";
  if (!/[a-z]/.test(password)) return "Inclua uma letra minúscula.";
  if (!/[A-Z]/.test(password)) return "Inclua uma letra maiúscula.";
  if (!/[0-9]/.test(password)) return "Inclua um número.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Inclua um símbolo.";
  return null;
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
  disabled,
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold">{label}</span>
      <span className="relative block">
        <FaLock
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={12}
          required
          disabled={disabled}
          className="w-full rounded-2xl border border-slate-300 bg-white py-3.5 pl-11 pr-12 outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 disabled:opacity-60 dark:border-white/10 dark:bg-white/5"
        />
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
        >
          {visible ? <FaEyeSlash /> : <FaEye />}
        </button>
      </span>
    </label>
  );
}

export default function PasswordResetForm({ firstAccess = false }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    const validationError = validatePassword(password);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    if (password !== confirmation) {
      setErrorMessage("As senhas informadas não são iguais.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const supabase = createClient();
      const { error: passwordError } = await supabase.auth.updateUser({
        password,
      });
      if (passwordError) throw passwordError;

      const { error: profileError } = await supabase.rpc(
        "confirmar_senha_atualizada",
      );
      if (profileError) throw profileError;

      setSuccess(true);

      const { error: signOutError } = await supabase.auth.signOut({
        scope: "global",
      });
      if (signOutError) {
        await supabase.auth.signOut({ scope: "local" });
      }

      window.setTimeout(() => router.replace("/login"), 1400);
    } catch (error) {
      console.error("[AUTH] Falha ao redefinir senha", {
        code: error?.code,
      });
      setErrorMessage(
        "Não foi possível atualizar a senha. Solicite um novo link e tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
          <FaCheckCircle className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-3xl font-black">Senha atualizada</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Suas sessões foram encerradas. Você será direcionado ao login.
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="text-xs font-black uppercase tracking-[.2em] text-sky-600">
        SOS Softwares
      </p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">
        {firstAccess ? "Crie sua senha definitiva" : "Defina uma nova senha"}
      </h1>
      <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
        Use pelo menos 12 caracteres, incluindo maiúscula, minúscula, número e
        símbolo.
      </p>

      <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
        <PasswordField
          id="new-password"
          label="Nova senha"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          visible={visible}
          onToggle={() => setVisible((current) => !current)}
          autoComplete="new-password"
          disabled={loading}
        />
        <PasswordField
          id="password-confirmation"
          label="Confirme a nova senha"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          visible={visible}
          onToggle={() => setVisible((current) => !current)}
          autoComplete="new-password"
          disabled={loading}
        />

        {errorMessage && (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-sky-600 px-6 py-3.5 font-bold text-white disabled:opacity-60"
        >
          {loading ? "Atualizando..." : "Salvar nova senha"}
        </button>
      </form>
    </>
  );
}
