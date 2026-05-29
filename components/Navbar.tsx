"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { auth } from "@/lib/firebase"
import { onAuthStateChanged, signOut, User } from "firebase/auth"

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })
    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    const confirmar = window.confirm("Deseja realmente sair?")
    if (!confirmar) return

    try {
      await signOut(auth)
      setUser(null)
      setOpen(false)
    } catch (error) {
      console.error("Erro ao fazer logout:", error)
    }
  }

  return (
    <nav className="bg-black text-white border-b-4 border-yellow-500" role="navigation" aria-label="Menu principal">
      <div className="container mx-auto flex items-center justify-between p-6">
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Logo Acolhe"
            width={50}
            height={50}
            className="rounded border-2 border-white"
          />
          <span className="text-2xl font-extrabold tracking-wide">ACOLHE</span>
        </Link>

        {/* MENU DESKTOP */}
        <div className="hidden md:flex items-center gap-8 text-lg font-bold">
          <Link href="/noticias" className="hover:text-yellow-400">📰 Notícias</Link>
          <Link href="/informacoes" className="hover:text-yellow-400">ℹ️ Informações</Link>
          <Link href="/cursos" className="hover:text-yellow-400">📚 Cursos</Link>
          <Link href="/empregos" className="hover:text-yellow-400">💼 Empregos</Link>
          <Link href="/lazer" className="hover:text-yellow-400">🎉 Lazer</Link>
          <Link href="/bate-papo" className="hover:text-yellow-400">💬 Bate Papo</Link>
        </div>

        {/* BOTÕES DESKTOP */}
        <div className="hidden md:flex gap-4 items-center">
          {user ? (
            <div className="relative">
              <Button
                variant="secondary"
                onClick={() => setOpen((prev) => !prev)}
                className="bg-yellow-500 text-black font-bold px-6 py-3 rounded-lg text-lg hover:bg-yellow-600"
                aria-haspopup="menu"
                aria-expanded={open}
              >
                👤 {user.displayName || user.email}
              </Button>

              {open && (
                <div
                  className="absolute text-lg right-0 mt-2 w-56 bg-white text-black rounded-lg shadow-lg border-2 border-black"
                  role="menu"
                >
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 font-bold hover:bg-gray-200"
                    role="menuitem"
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/register">
                <Button className="bg-yellow-500 text-black text-lg font-bold px-6 py-3 rounded-lg hover:bg-yellow-600">
                  📝 Registrar
                </Button>
              </Link>
              <Link href="/login">
                <Button className="bg-blue-700 text-white text-lg font-bold px-6 py-3 rounded-lg hover:bg-blue-900">
                  🔑 Login
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* BOTÃO HAMBÚRGUER MOBILE */}
        <button
          className="md:hidden text-3xl"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Fechar menu de navegação" : "Abrir menu de navegação"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? "✖" : "☰"}
        </button>
      </div>

      {/* MENU MOBILE */}
      {open && (
        <div
          id="mobile-menu"
          className="md:hidden flex flex-col gap-6 px-6 pb-6 text-lg font-bold bg-black text-white border-t-4 border-yellow-500"
          role="menu"
        >
          <Link href="/noticias" role="menuitem">📰 Notícias</Link>
          <Link href="/informacoes" role="menuitem">ℹ️ Informações</Link>
          <Link href="/cursos" role="menuitem">📚 Cursos</Link>
          <Link href="/empregos" role="menuitem">💼 Empregos</Link>
          <Link href="/lazer" role="menuitem">🎉 Lazer</Link>
          <Link href="/bate-papo" role="menuitem">💬 Bate Papo</Link>

          {user ? (
            <>
              <Link href="/perfil">
                <Button className="bg-yellow-500 text-black font-bold w-full px-4 py-3 rounded-lg hover:bg-yellow-600">
                  👤 Meu Perfil
                </Button>
              </Link>
              <Button
                onClick={handleLogout}
                className="bg-red-600 text-white font-bold w-full px-4 py-3 rounded-lg hover:bg-red-800"
              >
                🚪 Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/register">
                <Button className="bg-yellow-500 text-black font-bold w-full px-4 py-3 rounded-lg hover:bg-yellow-600">
                  📝 Registrar
                </Button>
              </Link>
              <Link href="/login">
                <Button className="bg-blue-700 text-white font-bold w-full px-4 py-3 rounded-lg hover:bg-blue-900">
                  🔑 Login
                </Button>
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}