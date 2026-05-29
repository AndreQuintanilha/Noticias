"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { auth, db } from "@/lib/firebase"
import { onAuthStateChanged, User } from "firebase/auth"
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove, onSnapshot } from "firebase/firestore"
import { User as UserIcon } from "lucide-react"

const salas = [
  { id: "sala1", nome: "Sala 1" },
  { id: "sala2", nome: "Sala 2" },
  { id: "sala3", nome: "Sala 3" },
  { id: "sala4", nome: "Sala 4" },
]

export default function Salas() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [apelido, setApelido] = useState("")
  const [usuariosPorSala, setUsuariosPorSala] = useState<Record<string, number>>({})
  const [salaAtual, setSalaAtual] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })

    const unsubscribes = salas.map((sala) => {
      const salaRef = doc(db, "salas", sala.id)
      return onSnapshot(salaRef, (snapshot) => {
        if (snapshot.exists()) {
          const dados = snapshot.data()
          const usuarios = dados.usuarios || []
          setUsuariosPorSala((prev) => ({
            ...prev,
            [sala.id]: usuarios.length,
          }))
        }
      })
    })

    const handleUnload = () => {
      if (user && salaAtual) {
        const salaRef = doc(db, "salas", salaAtual)
        updateDoc(salaRef, {
          usuarios: arrayRemove(user.uid),
        })
      }
    }
    window.addEventListener("beforeunload", handleUnload)

    return () => {
      unsubscribeAuth()
      unsubscribes.forEach((unsub) => unsub())
      window.removeEventListener("beforeunload", handleUnload)
    }
  }, [user, salaAtual])

  const entrarNaSala = async (salaId: string) => {
    if (!user) {
      alert("Você precisa estar logado para entrar na sala.")
      router.replace("/login")
      return
    }

    if (!apelido.trim()) {
      alert("Digite um apelido válido antes de entrar.")
      return
    }

    try {
      const salaRef = doc(db, "salas", salaId)
      const salaSnap = await getDoc(salaRef)

      if (salaSnap.exists()) {
        const dados = salaSnap.data()
        const usuarios = dados.usuarios || []

        if (usuarios.length >= 25) {
          alert("Sala cheia! Limite máximo de 25 usuários.")
          return
        }

        await updateDoc(salaRef, {
          usuarios: arrayUnion(user.uid),
        })

        setSalaAtual(salaId)
        router.push(`/bate-papo/${salaId}?apelido=${encodeURIComponent(apelido)}`)
      } else {
        alert("Sala não encontrada no banco de dados.")
      }
    } catch (error) {
      console.error("Erro ao entrar na sala:", error)
      alert("Ocorreu um erro ao tentar entrar na sala.")
    }
  }

  const sairDaSala = async () => {
    if (!user || !salaAtual) return
    try {
      const salaRef = doc(db, "salas", salaAtual)
      await updateDoc(salaRef, {
        usuarios: arrayRemove(user.uid),
      })
      setSalaAtual(null)
      alert("Você saiu da sala.")
    } catch (error) {
      console.error("Erro ao sair da sala:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen" role="status" aria-live="polite">
        Carregando...
      </div>
    )
  }

  return (
    <main className="p-6" role="main" aria-label="Página de salas de bate-papo">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-900" id="page-title">
        Salas de Bate-Papo
      </h1>

      {user ? (
        <p className="mb-4 text-lg text-blue-800 text-center">
          Bem-vindo, <span className="font-semibold">{user.email}</span>
        </p>
      ) : (
        <p className="mb-4 text-lg text-gray-600 text-center">
          Você não está logado. Clique em uma sala para ser redirecionado ao login.
        </p>
      )}

      {/* Input do apelido */}
      <div className="mb-6 max-w-md mx-auto">
        <label htmlFor="apelido" className="block mb-2 text-lg font-semibold">Digite seu apelido:</label>
        <input
          id="apelido"
          type="text"
          value={apelido}
          onChange={(e) => setApelido(e.target.value)}
          className="border p-3 rounded-lg w-full bg-white text-lg h-14 placeholder:text-lg focus:ring-2 focus:ring-blue-700"
          placeholder="Seu apelido..."
          required
          aria-required="true"
        />
      </div>

      <section aria-labelledby="salas-list-title">
        <h2 id="salas-list-title" className="sr-only">Lista de salas disponíveis</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
          {salas.map((sala) => (
            <Card
              key={sala.id}
              className="hover:shadow-xl transition border border-gray-200 rounded-xl h-56 flex flex-col justify-between"
              role="article"
              aria-labelledby={`sala-${sala.id}-titulo`}
            >
              <CardHeader className="bg-blue-50 rounded-t-xl">
                <CardTitle id={`sala-${sala.id}-titulo`} className="flex justify-between items-center text-blue-900 text-lg font-semibold">
                  {sala.nome}
                  <span className="flex items-center text-sm text-gray-700" aria-label={`Usuários na sala: ${usuariosPorSala[sala.id] || 0} de 25`}>
                    <UserIcon className="w-5 h-5 mr-1 text-blue-700" aria-hidden="true" />
                    {usuariosPorSala[sala.id] || 0}/25
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-4 flex flex-col justify-end">
                <Button
                  className="w-full h-12 rounded-lg bg-blue-900 text-white hover:bg-blue-800 font-semibold text-base"
                  onClick={() => entrarNaSala(sala.id)}
                  aria-label={`Entrar na ${sala.nome}`}
                >
                  Entrar na {sala.nome}
                </Button>
                {salaAtual === sala.id && (
                  <Button
                    className="w-full h-12 rounded-lg bg-red-600 text-white hover:bg-red-500 font-semibold text-base"
                    onClick={sairDaSala}
                    aria-label={`Sair da ${sala.nome}`}
                  >
                    Sair da Sala
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}