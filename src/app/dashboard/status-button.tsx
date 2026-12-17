"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch, errorMessage } from "@/lib/client/api";
import type { PropertyStatus } from "@/lib/schemas";

export function StatusButton({ id, status }: { id: string; status: PropertyStatus }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function onClick() {
    setPending(true);
    setMessage("");
    try {
      await apiFetch(`/api/properties/${id}`, {
        method: "PATCH",
        body: { status: status === "active" ? "sold" : "active" },
      });
      router.refresh();
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className="min-h-11 underline" disabled={pending} onClick={onClick}>
        {status === "active" ? "Marcar como vendida" : "Reactivar"}
      </button>
      {message && <p role="alert">{message}</p>}
    </>
  );
}
