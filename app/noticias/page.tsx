"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { db } from "@/lib/firebase"
import { collection, getDocs } from "firebase/firestore"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog"
import { X } from "lucide-react"

type Noticia = {
  id: string
  titulo: string
  imagem: string
  texto: string
  resumoTexto: string
  destaque?: boolean
}

export default function Noticias() {
  const [destaque, setDestaque] = useState<Noticia | null>(null)
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState<Noticia[]>([])
  const [selected, setSelected] = useState<Noticia | null>(null)

  // 🔎 Pesquisa automática
  const handleSearch = async (term: string) => {
    try {
      const noticiasSnap = await getDocs(collection(db, "noticias"))
      const historicoSnap = await getDocs(collection(db, "historico_noticias"))

      const allDocs = [...noticiasSnap.docs, ...historicoSnap.docs]

      const results = allDocs.map((docSnap) => {
        const d = docSnap.data()
        return {
          id: docSnap.id,
          titulo: d.titulo || "",
          imagem: d.imagem || "",
          texto: d.texto || "",
          resumoTexto: d.resumoTexto || "",
          destaque: d.destaque || false,
        } as Noticia
      }).filter((n) =>
        n.titulo.toLowerCase().includes(term.toLowerCase()) ||
        n.texto.toLowerCase().includes(term.toLowerCase()) ||
        n.resumoTexto.toLowerCase().includes(term.toLowerCase())
      )

      setSearchResults(results)
    } catch (err) {
      console.error("Erro na pesquisa:", err)
    }
  }

  // 📥 Carregar notícias principais
  useEffect(() => {
    const fetchNoticias = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "noticias"))
        const data = querySnapshot.docs.map((docSnap) => {
          const d = docSnap.data()
          return {
            id: docSnap.id,
            titulo: d.titulo || "",
            imagem: d.imagem || "",
            texto: d.texto || "",
            resumoTexto: d.resumoTexto || "",
            destaque: d.destaque || false,
          } as Noticia
        })

        setDestaque(data.find((n) => n.destaque) || null)
        setNoticias(data.filter((n) => !n.destaque))
      } catch (err) {
        console.error("Erro ao buscar notícias:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchNoticias()
  }, [])

  if (loading) {
    return <div className="p-6" role="status" aria-live="polite">Carregando notícias...</div>
  }

  return (
    <main className="space-y-10" role="main" aria-label="Página de notícias">
      {/* 🔎 Barra de pesquisa automática */}
      <div className="flex gap-2 mb-6 bg-white h-14 text-lg placeholder:text-lg">
        <label htmlFor="search" className="sr-only">Pesquisar notícias</label>
        <input
          id="search"
          type="text"
          placeholder="Pesquisar notícias..."
          value={searchTerm}
          onChange={(e) => {
            const value = e.target.value
            setSearchTerm(value)
            if (value.trim() === "") {
              setSearchResults([])
            } else {
              handleSearch(value)
            }
          }}
          className="flex-1 border p-2 rounded"
          aria-label="Campo de pesquisa de notícias"
        />
      </div>

      {/* 📌 Resultados da pesquisa */}
      {searchResults.length > 0 && (
        <section className="space-y-6" aria-labelledby="search-results-title">
          <h2 id="search-results-title" className="text-2xl font-bold">Resultados da Pesquisa</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {searchResults.map((n) => (
              <Card
                key={n.id}
                className="overflow-hidden cursor-pointer"
                onClick={() => setSelected(n)}
                role="button"
                aria-label={`Abrir notícia: ${n.titulo}`}
              >
                <div className="relative h-40 w-full">
                  <Image
                    src={n.imagem}
                    alt={`Imagem da notícia: ${n.titulo}`}
                    fill
                    className="object-cover"
                  />
                </div>
                <CardHeader>
                  <CardTitle>{n.titulo}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{n.resumoTexto}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* 📰 Notícia de destaque */}
      {destaque && (
        <section
          className="relative h-[400px] rounded-xl overflow-hidden cursor-pointer"
          onClick={() => setSelected(destaque)}
          role="button"
          aria-label={`Abrir notícia em destaque: ${destaque.titulo}`}
        >
          <Image
            src={destaque.imagem}
            alt={`Imagem da notícia em destaque: ${destaque.titulo}`}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/30 flex flex-col justify-end p-6 text-white">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {destaque.titulo}
            </h1>
            <p className="max-w-xl text-gray-200">{destaque.resumoTexto}</p>
          </div>
        </section>
      )}

      {/* 📌 Outras notícias */}
      <section className="space-y-6" aria-labelledby="latest-news-title">
        <h2 id="latest-news-title" className="text-2xl font-bold">Últimas Notícias</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {noticias.map((n) => (
            <Card
              key={n.id}
              className="overflow-hidden cursor-pointer"
              onClick={() => setSelected(n)}
              role="button"
              aria-label={`Abrir notícia: ${n.titulo}`}
            >
              <div className="relative h-40 w-full">
                <Image
                  src={n.imagem}
                  alt={`Imagem da notícia: ${n.titulo}`}
                  fill
                  className="object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle className="text-xl font-bold text-black">{n.titulo}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg text-gray-900">{n.resumoTexto}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 📖 Modal central responsivo */}
      {selected && (
        <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
          
          <DialogContent
              className="sm:max-w-2xl animate-in fade-in-0 zoom-in-95 duration-200"
              aria-labelledby="dialog-title"
              role="dialog"
            >
              {/* Botão X */}
              <DialogClose
                className="absolute top-4 right-4 text-gray-500 hover:text-black"
                onClick={() => setSelected(null)}
                aria-label="Fechar notícia"
              >
                <X className="h-6 w-6" />
              </DialogClose>

              {/* Título centralizado */}
              <DialogHeader>
                <DialogTitle id="dialog-title" className="text-2xl font-bold text-center">
                  {selected.titulo}
                </DialogTitle>
              </DialogHeader>

              {/* Conteúdo com rolagem */}
              <div className="space-y-4 mt-4 max-h-[70vh] overflow-y-auto pr-2">
                <div className="relative h-64 w-full">
                  <Image
                    src={selected.imagem}
                    alt={`Imagem da notícia: ${selected.titulo}`}
                    fill
                    className="object-cover rounded"
                  />
                </div>
                <p className="text-gray-700 text-xl whitespace-pre-line">
                  {selected.texto}
                </p>
              </div>
            </DialogContent>
        </Dialog>
      )}
    </main>
  )
}