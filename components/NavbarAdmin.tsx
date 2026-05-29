"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { auth } from "@/lib/firebase"
import { onAuthStateChanged, signOut, User } from "firebase/auth"
import router from "next/router"

export default function NavbarAdmin() {
  const [user, setUser] = useState<User | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (!currentUser) {
        router.replace("/")
      }
    })
    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    const confirmar = window.confirm("Deseja realmente sair?")
    if (!confirmar) return
    try {
      await signOut(auth)
      setMenuOpen(false)
      router.replace("/")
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

        {/* BOTÃO HAMBÚRGUER MOBILE */}
        <button
          className="md:hidden text-3xl"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {menuOpen ? "✖" : "☰"}
        </button>

        {/* MENU ADMIN DESKTOP */}
        <div className="hidden md:flex items-center gap-8 text-xl font-bold">
          <Link href="/admin/noticias" className="hover:text-yellow-400">📰 Notícias</Link>
          <Link href="/admin/informacoes" className="hover:text-yellow-400">ℹ️ Informações</Link>
          <Link href="/admin/cursos" className="hover:text-yellow-400">📚 Cursos</Link>
          <Link href="/admin/empregos" className="hover:text-yellow-400">💼 Empregos</Link>
          <Link href="/admin/lazer" className="hover:text-yellow-400">🎉 Lazer</Link>
        </div>

        {/* PERFIL ADMIN DESKTOP */}
        <div className="hidden md:flex gap-4 items-center">
          {user ? (
            <div className="relative">
              <Button
                variant="secondary"
                onClick={() => setMenuOpen(!menuOpen)}
                className="bg-yellow-500 text-black font-bold px-6 py-3 rounded-lg text-xl hover:bg-yellow-600"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                
              >
                👤 {user.email}
              </Button>

              {menuOpen && (
                <div
                  className="absolute text-lg right-0 mt-2 w-48 bg-white text-black rounded-lg shadow-lg border-2 border-black"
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
            <Link href="/login">
              <Button className="bg-blue-700 text-white text-lg font-bold px-6 py-3 rounded-lg hover:bg-blue-900">
                🔑 Login
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* MENU MOBILE */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden flex flex-col gap-6 px-6 pb-6 text-xl font-bold bg-black text-white border-t-4 border-yellow-500"
          role="menu"
        >
          <Link href="/admin/noticias" role="menuitem" onClick={() => setMenuOpen(false)}>📰 Notícias</Link>
          <Link href="/admin/informacoes" role="menuitem" onClick={() => setMenuOpen(false)}>ℹ️ Informações</Link>
          <Link href="/admin/cursos" role="menuitem" onClick={() => setMenuOpen(false)}>📚 Cursos</Link>
          <Link href="/admin/empregos" role="menuitem" onClick={() => setMenuOpen(false)}>💼 Empregos</Link>
          <Link href="/admin/lazer" role="menuitem" onClick={() => setMenuOpen(false)}>🎉 Lazer</Link>
          

          {user ? (
            <>
              <Button className="bg-yellow-500 text-black font-bold w-full px-4 py-3 rounded-lg hover:bg-yellow-600">
                👤 {user.email}
              </Button>
              <Button
                onClick={handleLogout}
                className="bg-red-600 text-white font-bold w-full px-4 py-3 rounded-lg hover:bg-red-800"
              >
                🚪 Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/register" onClick={() => setMenuOpen(false)}>
                <Button className="bg-yellow-500 text-black font-bold w-full px-4 py-3 rounded-lg hover:bg-yellow-600">
                  📝 Registrar
                </Button>
              </Link>
              <Link href="/login" onClick={() => setMenuOpen(false)}>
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