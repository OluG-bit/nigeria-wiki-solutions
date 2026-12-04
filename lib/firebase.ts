// Browser-only helper. Firebase is loaded lazily so it never slows the first paint.

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export type SaveResult = "ok" | "exists" | "not-configured" | "invalid" | "error";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function saveSubscriber(raw: string): Promise<SaveResult> {
  const email = raw.trim().toLowerCase();
  if (!EMAIL.test(email) || email.length >= 200) return "invalid";
  if (!config.apiKey || !config.projectId) return "not-configured";

  try {
    const { initializeApp, getApps } = await import("firebase/app");
    const { getFirestore, doc, setDoc, serverTimestamp } = await import("firebase/firestore");
    const app = getApps()[0] ?? initializeApp(config);
    const db = getFirestore(app);
    // The email is the document id, so the same address cannot be added twice.
    // Security rules only allow "create", so a repeat sign-up is refused as an update.
    await setDoc(doc(db, "subscribers", encodeURIComponent(email)), {
      email,
      createdAt: serverTimestamp(),
      source: typeof window !== "undefined" ? window.location.pathname : "",
    });
    return "ok";
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "permission-denied") return "exists";
    console.error("Newsletter sign-up failed", err);
    return "error";
  }
}
