"use client"

import { useState, useEffect } from "react"
import { db } from "@/lib/firebase"
import { collection, getDocs } from "firebase/firestore"
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"

type Informacao = {
  id: string
  titulo: string
  subtitulo: string
  descricao: string
}

export default function InformacoesPage() {
  const [busca, setBusca] = useState("")
  const [informacoes, setInformacoes] = useState<Informacao[]>([])

  useEffect(() => {
    const fetchInformacoes = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "informacoes"))
        const data = querySnapshot.docs.map((docSnap) => {
          const d = docSnap.data()
          return {
            id: docSnap.id,
            titulo: d.titulo || "",
            subtitulo: d.subtitulo || "",
            descricao: d.descricao || "",
          } as Informacao
        })
        setInformacoes(data)
      } catch (err) {
        console.error("Erro ao buscar informações:", err)
      }
    }

    fetchInformacoes()
  }, [])

  const filtrados = informacoes.filter((item) =>
    item.titulo.toLowerCase().includes(busca.toLowerCase()) ||
    item.descricao.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <main className="container mx-auto p-8" role="main" aria-label="Página de informações sobre direitos da pessoa com deficiência">
      {/* Título da página */}
      <h1 className="text-3xl font-bold mb-6" id="page-title">
        Direitos da Pessoa com Deficiência (PCD)
      </h1>

      {/* Campo de busca */}
      <div className="mb-8">
        <label htmlFor="search" className="sr-only">Pesquisar informações</label>
        <Input
          id="search"
          placeholder="Pesquisar informações..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="bg-white text-lg h-14 placeholder:text-lg"
          aria-label="Campo de pesquisa de informações"
        />
      </div>

      {/* Grid de cards */}
      <section aria-labelledby="info-list-title">
        <h2 id="info-list-title" className="sr-only">Lista de informações filtradas</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtrados.map((item) => (
            <Card key={item.id} role="article" aria-labelledby={`info-${item.id}-titulo`}>
              <CardHeader>
                <h3 id={`info-${item.id}-titulo`} className="text-2xl font-bold">
                  {item.titulo}
                </h3>
                <p className="text-lg font-semibold text-blue-600">
                  {item.subtitulo}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-lg">{item.descricao}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}