"use client"

import { useState } from "react"
import { auth } from "@/lib/firebase"
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail } from "firebase/auth"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [alertType, setAlertType] = useState<"success" | "error" | "warning" | null>(null)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user

      if (user.emailVerified) {
        setMessage("Login realizado com sucesso!")
        setAlertType("success")
        router.push("/acolhe")
      } else {
        setMessage("Confirme seu email antes de entrar.")
        setAlertType("warning")
        await auth.signOut()
      }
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

  const handleResetPassword = async () => {
    if (!email) {
      setMessage("Digite seu e-mail para redefinir a senha.")
      setAlertType("warning")
      return
    }
    try {
      await sendPasswordResetEmail(auth, email)
      setMessage("Um e-mail de redefinição de senha foi enviado.")
      setAlertType("success")
    } catch (error: unknown) {
      if (error instanceof Error) {
        setMessage("Erro ao enviar e-mail: " + error.message)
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
      <section className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md" aria-labelledby="login-title">
        <h1 id="login-title" className="text-3xl font-bold mb-6 text-center">Login</h1>

        <form onSubmit={handleLogin} className="flex flex-col gap-4" aria-label="Formulário de login">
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
            aria-label="Entrar com email e senha"
          >
            Entrar
          </button>

          <button
            type="button"
            onClick={handleResetPassword}
            className="text-blue-600 underline mt-2"
            aria-label="Redefinir senha"
          >
            Esqueci minha senha
          </button>
        </form>

        <div className="mt-6">
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-red-500 text-white p-3 rounded text-lg font-semibold"
            aria-label="Entrar com conta Google"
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
                : alertType === "warning"
                ? "bg-yellow-100 border border-yellow-400 text-yellow-700"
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