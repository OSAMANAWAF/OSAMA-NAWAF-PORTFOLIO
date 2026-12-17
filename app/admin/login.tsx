"use client";

import { useState, type FormEvent } from "react";

export function Login({ ready }: { ready: boolean }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const password = new FormData(e.currentTarget).get("password");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }).catch(() => null);
    if (res?.ok) return location.reload();
    setError((await res?.json().catch(() => null))?.error ?? "تعذّر الاتصال بالسيرفر.");
    setBusy(false);
  }
  return (
    <main className="login">
      <form onSubmit={submit}>
        <h1>لوحة التحكم</h1>
        {!ready && <p className="err">اللوحة غير مفعّلة بعد. عيّن ADMIN_PASSWORD و SESSION_SECRET في ملف ‎.env.local ثم أعد التشغيل.</p>}
        <label>كلمة المرور<input type="password" name="password" autoComplete="current-password" required autoFocus /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="pri" disabled={busy}>{busy ? "جارٍ الدخول…" : "دخول"}</button>
      </form>
    </main>
  );
}
