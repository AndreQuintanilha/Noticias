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

type Curso = {
  id: string
  titulo_curso: string
  instituicao: string
  descricao: string
  duracao: string
  modalidade: string
  acessibilidade: string
  data_inicio: string
  data_fim: string
  data_publicacao: string
  link_inscricao: string
}

export default function CursosPage() {
  const [busca, setBusca] = useState("")
  const [cursos, setCursos] = useState<Curso[]>([])

  useEffect(() => {
    const fetchCursos = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "cursos"))
        const data = querySnapshot.docs.map((docSnap) => {
          const d = docSnap.data()
          return {
            id: docSnap.id,
            titulo_curso: d.titulo_curso || "",
            instituicao: d.instituicao || "",
            descricao: d.descricao || "",
            duracao: d.duracao || "",
            modalidade: d.modalidade || "",
            acessibilidade: d.acessibilidade || "",
            data_inicio: d.data_inicio || "",
            data_fim: d.data_fim || "",
            data_publicacao: d.data_publicacao || "",
            link_inscricao: d.link_inscricao || "",
          } as Curso
        })
        setCursos(data)
      } catch (err) {
        console.error("Erro ao buscar cursos:", err)
      }
    }

    fetchCursos()
  }, [])

  const filtrados = cursos.filter((curso) =>
    curso.titulo_curso.toLowerCase().includes(busca.toLowerCase()) ||
    curso.instituicao.toLowerCase().includes(busca.toLowerCase()) ||
    curso.descricao.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <main className="container mx-auto p-8" role="main" aria-label="Página de cursos e capacitações para pessoas com deficiência">
      {/* Título da página */}
      <h1 className="text-3xl font-bold mb-6" id="page-title">
        Cursos e Capacitações para PCD
      </h1>

      {/* Campo de busca */}
      <div className="mb-8">
        <label htmlFor="search" className="sr-only">Pesquisar cursos</label>
        <Input
          id="search"
          placeholder="Pesquisar cursos..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="bg-white text-lg h-14 placeholder:text-lg"
          aria-label="Campo de pesquisa de cursos"
        />
      </div>

      {/* Grid de cards */}
      <section aria-labelledby="courses-list-title">
        <h2 id="courses-list-title" className="sr-only">Lista de cursos filtrados</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtrados.map((curso) => (
            <Card key={curso.id} className="p-4" role="article" aria-labelledby={`curso-${curso.id}-titulo`}>
              <CardHeader>
                <h3 id={`curso-${curso.id}-titulo`} className="text-2xl font-bold">
                  {curso.titulo_curso}
                </h3>
                <p className="text-lg font-semibold text-blue-600">{curso.instituicao}</p>
                <p className="text-base text-gray-500">Publicado em: {curso.data_publicacao}</p>
              </CardHeader>
              <CardContent className="flex flex-col space-y-3 h-full">
                  <p className="text-lg">{curso.descricao}</p>
                  <p className="text-lg">
                    <span className="font-semibold">Duração:</span> {curso.duracao}
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold">Modalidade:</span> {curso.modalidade}
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold">Acessibilidade:</span> {curso.acessibilidade}
                  </p>
                  <p className="text-lg">
                    <span className="font-semibold">Início:</span> {curso.data_inicio} | 
                    <span className="font-semibold"> Fim:</span> {curso.data_fim}
                  </p>

                  {/* Botão sempre no final */}
                  <a
                    href={curso.link_inscricao}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-auto text-center bg-blue-600 text-white py-2 rounded-md font-semibold hover:bg-blue-700 transition"
                    aria-label={`Inscrever-se no curso ${curso.titulo_curso} da instituição ${curso.instituicao}`}
                  >
                    Inscreva-se
                  </a>
                </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}