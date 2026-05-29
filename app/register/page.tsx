"use client"

import { useState } from "react"
import { auth } from "@/lib/firebase"
import { createUserWithEmailAndPassword, sendEmailVerification, GoogleAuthProvider, signInWithPopup } from "firebase/auth"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [alertType, setAlertType] = useState<"success" | "error" | "warning" | null>(null)
  const router = useRouter()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const user = userCredential.user

      await sendEmailVerification(user)

      setMessage("Cadastro realizado! Verifique seu email para confirmar a conta.")
      setAlertType("success")

      // força logout imediato
      await auth.signOut()
    } catch (error: unknown) {
      if (error instanceof Error) {
        setMessage("Erro: " + error.message)
        setAlertType("error")
      } else {
        setMessage("Erro inesperado")
        setAlertType("error")
      }
    }
  }

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider()
      await signInWithPopup(auth, provider)
      router.push("/acolhe")
    } catch (error: unknown) {
      if (error instanceof Error) {
        setMessage("Erro no Google Login: " + error.message)
        setAlertType("error")
      } else {
        setMessage("Erro inesperado no Google Login")
        setAlertType("error")
      }
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100" role="main">
      <section className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md" aria-labelledby="register-title">
        <h1 id="register-title" className="text-3xl font-bold mb-6 text-center">Registrar</h1>

        <form onSubmit={handleRegister} className="flex flex-col gap-4" aria-label="Formulário de registro">
          <label htmlFor="email" className="sr-only">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Seu email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border p-3 rounded text-lg"
            required
            aria-required="true"
          />

          <label htmlFor="password" className="sr-only">Senha</label>
          <input
            id="password"
            type="password"
            placeholder="Sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border p-3 rounded text-lg"
            required
            aria-required="true"
          />

          <button
            type="submit"
            className="bg-blue-600 text-white p-3 rounded text-lg font-semibold"
            aria-label="Registrar com email e senha"
          >
            Registrar
          </button>
        </form>

        <div className="mt-6">
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-red-500 text-white p-3 rounded text-lg font-semibold"
            aria-label="Registrar com conta Google"
          >
            Entrar com Google
          </button>
        </div>

        {message && (
          <div
            role="alert"
            aria-live="assertive"
            className={`mt-4 p-3 rounded text-center ${
              alertType === "success"
                ? "bg-green-100 border border-green-400 text-green-700"
                : "bg-red-100 border border-red-400 text-red-700"
            }`}
          >
            {message}
          </div>
        )}
      </section>
    </main>
  )
}