"use client"
import "./globals.css"
import { useEffect, useState } from "react"
import { auth } from "@/lib/firebase"
import { onAuthStateChanged } from "firebase/auth"
import Navbar from "@/components/Navbar"        // global
import NavbarAdmin from "@/components/NavbarAdmin" // admin

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user?.email === "rjandre_86@outlook.com" && user.emailVerified) {
        setIsAdmin(true)
      } else {
        setIsAdmin(false)
      }
    })
    return () => unsubscribe()
  }, [])

  return (
    <html lang="pt-BR">
      <body className="bg-gray-100">
        {/* Se admin → NavbarAdmin, senão → Navbar global */}
        {isAdmin ? <NavbarAdmin /> : <Navbar />}

        <main className="container mx-auto p-6">
          {children}
        </main>
      </body>
    </html>
  )
}