"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function MediaUploadForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: new FormData(form) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Image could not be uploaded.");
      setMessage("Image uploaded and registered.");
      form.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image could not be uploaded.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="form-card" onSubmit={submit}><div className="field"><label htmlFor="media-file">Image file (PNG, JPEG, WebP; maximum 5 MiB)</label><input id="media-file" name="file" type="file" accept="image/png,image/jpeg,image/webp" required /></div><button className="button button-primary" disabled={busy} style={{ marginTop: 16 }}>{busy ? "Uploading…" : "Upload image"}</button>{message && <p className="auth-note" role="status">{message}</p>}</form>;
}
