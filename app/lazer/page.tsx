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

type Lazer = {
  id: string
  titulo_evento: string
  tipo_evento: string
  descricao: string
  localizacao: string
  acessibilidade: string
  data_evento: string
  data_publicacao: string
  link_evento: string
}

export default function LazerPage() {
  const [busca, setBusca] = useState("")
  const [eventos, setEventos] = useState<Lazer[]>([])

  useEffect(() => {
    const fetchEventos = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "lazer"))
        const data = querySnapshot.docs.map((docSnap) => {
          const d = docSnap.data()
          return {
            id: docSnap.id,
            titulo_evento: d.titulo_evento || "",
            tipo_evento: d.tipo_evento || "",
            descricao: d.descricao || "",
            localizacao: d.localizacao || "",
            acessibilidade: d.acessibilidade || "",
            data_evento: d.data_evento || "",
            data_publicacao: d.data_publicacao || "",
            link_evento: d.link_evento || "",
          } as Lazer
        })
        setEventos(data)
      } catch (err) {
        console.error("Erro ao buscar eventos:", err)
      }
    }

    fetchEventos()
  }, [])

  const filtrados = eventos.filter((evento) =>
    evento.titulo_evento.toLowerCase().includes(busca.toLowerCase()) ||
    evento.tipo_evento.toLowerCase().includes(busca.toLowerCase()) ||
    evento.descricao.toLowerCase().includes(busca.toLowerCase()) ||
    evento.localizacao.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <main className="container mx-auto p-8" role="main" aria-label="Página de eventos de lazer inclusivos">
      {/* Título da página */}
      <h1 className="text-3xl font-bold mb-6" id="page-title">
        Eventos de Lazer Inclusivos
      </h1>

      {/* Campo de busca */}
      <div className="mb-8">
        <label htmlFor="search" className="sr-only">Pesquisar eventos</label>
        <Input
          id="search"
          placeholder="Pesquisar eventos..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="bg-white text-lg h-14 placeholder:text-lg"
          aria-label="Campo de pesquisa de eventos"
        />
      </div>

      {/* Grid de cards */}
      <section aria-labelledby="events-list-title">
        <h2 id="events-list-title" className="sr-only">Lista de eventos filtrados</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtrados.map((evento) => (
            <Card key={evento.id} className="p-4" role="article" aria-labelledby={`evento-${evento.id}-titulo`}>
              <CardHeader>
                <h3 id={`evento-${evento.id}-titulo`} className="text-2xl font-bold">
                  {evento.titulo_evento}
                </h3>
                <p className="text-lg font-semibold text-blue-600">{evento.tipo_evento}</p>
                <p className="text-base text-gray-500">Publicado em: {evento.data_publicacao}</p>
              </CardHeader>
              <CardContent className="flex flex-col space-y-3 h-full">
                  <p className="text-lg">{evento.descricao}</p>
                  <p className="text-lg">
                    <span className="font-semibold">Localização:</span> {evento.localizacao}
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold">Acessibilidade:</span> {evento.acessibilidade}
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold">Data do Evento:</span> {evento.data_evento}
                  </p>

                  {/* Botão sempre no final */}
                  <a
                    href={evento.link_evento}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-auto text-center bg-blue-600 text-white py-2 rounded-md font-semibold hover:bg-blue-700 transition"
                    aria-label={`Ver detalhes do evento ${evento.titulo_evento}`}
                  >
                    Ver Detalhes
                  </a>
                </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}