"use client"

import { login } from "@/actions/login"
import { useState, useTransition } from "react"

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function onSubmit(formData: FormData) { // Changed to accept FormData directly for use with action, or kept as event handler
    setError(null)

    startTransition(async () => {
      const data = Object.fromEntries(formData)
      // We need to pass the object expected by Zod schema in actions/login.ts, which is { email, password }
      // but the action expects the values, not the formData object if we follow the signature `login(values: z.infer<typeof LoginSchema>)`.
      // Let's check actions/login.ts signature again. 
      // It is `export const login = async (values: z.infer<typeof LoginSchema>)`

      const res = await login({
        email: data.email as string,
        password: data.password as string,
      })

      if (res?.error) {
        setError(res.error)
        return
      }

      // If splashText is present or success
      if (res?.success) {
        // You might want to show splash screen here if you had one, but for now strict redirect.
        // Using window.location to ensure session cookie is picked up properly
        window.location.assign("/dashboard")
      }
    })
  }

  // Wrapper to handle the form event
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    onSubmit(formData)
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-lg border p-6 shadow"
      >
        <h1 className="text-xl font-semibold">Sign in</h1>

        <input name="email" type="email" required disabled={isPending} placeholder="Email" className="w-full p-2 border rounded" />
        <input name="password" type="password" required disabled={isPending} placeholder="Password" className="w-full p-2 border rounded" />

        {error && <p className="text-red-600">{error}</p>}

        <button type="submit" disabled={isPending} className="w-full bg-black text-white py-2 rounded">
          {isPending ? "Signing in..." : "Login"}
        </button>
      </form>
    </div>
  )
}
