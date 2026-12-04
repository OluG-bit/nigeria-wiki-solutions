"use client";

import { useState, type FormEvent } from "react";
import { saveSubscriber } from "@/lib/firebase";

type State = { kind: "idle" | "sending" | "done" | "error"; msg?: string };

export default function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setState({ kind: "sending" });
    const result = await saveSubscriber(email);
    if (result === "ok") {
      setEmail("");
      setState({ kind: "done", msg: "Thank you. The next edition will find you." });
    } else if (result === "exists") {
      setState({ kind: "done", msg: "That address is already on our list. Thank you for reading." });
    } else if (result === "not-configured") {
      setState({ kind: "error", msg: "Sign-up is not switched on yet. Please check back soon." });
    } else {
      setState({ kind: "error", msg: "Something went wrong. Please try again in a moment." });
    }
  }

  return (
    <>
      <h3>{compact ? "Get the Paper" : "Subscribe to the Paper"}</h3>
      <p>Each new edition, sent to your inbox. No noise, no selling your address.</p>
      <form onSubmit={onSubmit}>
        <label htmlFor={compact ? "nl-email-c" : "nl-email"} className="sr-only">Email address</label>
        <input
          id={compact ? "nl-email-c" : "nl-email"}
          type="email"
          required
          placeholder="your.name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <button className="btn" type="submit" disabled={state.kind === "sending"}>
          {state.kind === "sending" ? "Sending" : "Send me the paper"}
        </button>
        {state.msg && <p className="form-msg" role="status">{state.msg}</p>}
      </form>
    </>
  );
}
