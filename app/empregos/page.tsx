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

type Emprego = {
  id: string
  titulo_vaga: string
  empresa: string
  descricao: string
  requisitos: string
  localizacao: string
  tipo_deficiencia: string
  data_publicacao: string
  link_candidatura: string
}

export default function EmpregosPage() {
  const [busca, setBusca] = useState("")
  const [empregos, setEmpregos] = useState<Emprego[]>([])

  useEffect(() => {
    const fetchEmpregos = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "empregos"))
        const data = querySnapshot.docs.map((docSnap) => {
          const d = docSnap.data()
          return {
            id: docSnap.id,
            titulo_vaga: d.titulo_vaga || "",
            empresa: d.empresa || "",
            descricao: d.descricao || "",
            requisitos: d.requisitos || "",
            localizacao: d.localizacao || "",
            tipo_deficiencia: d.tipo_deficiencia || "",
            data_publicacao: d.data_publicacao || "",
            link_candidatura: d.link_candidatura || "",
          } as Emprego
        })
        setEmpregos(data)
      } catch (err) {
        console.error("Erro ao buscar empregos:", err)
      }
    }

    fetchEmpregos()
  }, [])

  const filtrados = empregos.filter((job) =>
    job.titulo_vaga.toLowerCase().includes(busca.toLowerCase()) ||
    job.empresa.toLowerCase().includes(busca.toLowerCase()) ||
    job.descricao.toLowerCase().includes(busca.toLowerCase()) ||
    job.localizacao.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <main className="container mx-auto p-8" role="main" aria-label="Página de vagas de emprego para pessoas com deficiência">
      {/* Título da página */}
      <h1 className="text-3xl font-bold mb-6" id="page-title">
        Vagas de Emprego para PCD
      </h1>

      {/* Campo de busca */}
      <div className="mb-8">
        <label htmlFor="search" className="sr-only">Pesquisar vagas</label>
        <Input
          id="search"
          placeholder="Pesquisar vagas..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="bg-white text-lg h-14 placeholder:text-lg"
          aria-label="Campo de pesquisa de vagas de emprego"
        />
      </div>

      {/* Grid de cards */}
      <section aria-labelledby="jobs-list-title">
        <h2 id="jobs-list-title" className="sr-only">Lista de vagas filtradas</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtrados.map((job) => (
            <Card key={job.id} className="p-4" role="article" aria-labelledby={`job-${job.id}-titulo`}>
              <CardHeader>
                <h3 id={`job-${job.id}-titulo`} className="text-2xl font-bold">
                  {job.titulo_vaga}
                </h3>
                <p className="text-lg font-semibold text-blue-600">{job.empresa}</p>
                <p className="text-base text-gray-500">Publicado em: {job.data_publicacao}</p>
              </CardHeader>
              <CardContent className="flex flex-col space-y-3 h-full">
                  <p className="text-lg">{job.descricao}</p>
                  <p className="text-lg">
                    <span className="font-semibold">Localização:</span> {job.localizacao}
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold">Requisitos:</span> {job.requisitos}
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold">Deficiência:</span> {job.tipo_deficiencia}
                  </p>

                  {/* Botão sempre no final */}
                  <a
                    href={job.link_candidatura}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-auto text-center bg-blue-600 text-white py-2 rounded-md font-semibold hover:bg-blue-700 transition"
                    aria-label={`Candidatar-se à vaga ${job.titulo_vaga} na empresa ${job.empresa}`}
                  >
                    Candidatar-se
                  </a>
                </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}