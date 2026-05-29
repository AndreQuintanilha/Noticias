"use client"

import { useState, useEffect } from "react"
import { db, auth } from "@/lib/firebase"
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore"
import { onAuthStateChanged, User } from "firebase/auth"
import { useRouter } from "next/navigation"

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

export default function AdminLazerPage() {
  const [eventos, setEventos] = useState<Lazer[]>([])
  const [tituloEvento, setTituloEvento] = useState("")
  const [tipoEvento, setTipoEvento] = useState("")
  const [descricao, setDescricao] = useState("")
  const [localizacao, setLocalizacao] = useState("")
  const [acessibilidade, setAcessibilidade] = useState("")
  const [dataEvento, setDataEvento] = useState("")
  const [dataPublicacao, setDataPublicacao] = useState("")
  const [linkEvento, setLinkEvento] = useState("")
  const [editId, setEditId] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (!currentUser) router.replace("/")
    })
    return () => unsubscribe()
  }, [router])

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

  useEffect(() => {
    const load = async () => {
      await fetchEventos()
    }
    load()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editId) {
        await updateDoc(doc(db, "lazer", editId), {
          titulo_evento: tituloEvento,
          tipo_evento: tipoEvento,
          descricao,
          localizacao,
          acessibilidade,
          data_evento: dataEvento,
          data_publicacao: dataPublicacao,
          link_evento: linkEvento,
        });
      window.alert("✏️ Evento atualizado com sucesso!");
      } else {
        await addDoc(collection(db, "lazer"), {
          titulo_evento: tituloEvento,
          tipo_evento: tipoEvento,
          descricao,
          localizacao,
          acessibilidade,
          data_evento: dataEvento,
          data_publicacao: dataPublicacao,
          link_evento: linkEvento,
        });
      window.alert("✅ Evento cadastrado com sucesso!");
    }
      setTituloEvento("")
      setTipoEvento("")
      setDescricao("")
      setLocalizacao("")
      setAcessibilidade("")
      setDataEvento("")
      setDataPublicacao("")
      setLinkEvento("")
      setEditId(null)
      await fetchEventos()
    } catch (err) {
      console.error("Erro ao salvar evento:", err)
      window.alert("❌ Erro ao salvar evento. Tente novamente.");

    }
  }

  const handleEdit = (evento: Lazer) => {
    setTituloEvento(evento.titulo_evento)
    setTipoEvento(evento.tipo_evento)
    setDescricao(evento.descricao)
    setLocalizacao(evento.localizacao)
    setAcessibilidade(evento.acessibilidade)
    setDataEvento(evento.data_evento)
    setDataPublicacao(evento.data_publicacao)
    setLinkEvento(evento.link_evento)
    setEditId(evento.id)
  }

  const handleDelete = async (id: string) => {
    const confirmar = window.confirm("Deseja realmente excluir este evento?")
    if (!confirmar) return
    try {
      await deleteDoc(doc(db, "lazer", id))
      await fetchEventos()
    } catch (err) {
      console.error("Erro ao deletar evento:", err)
    }
  }

  if (!user) return null

  return (
    <main className="p-6 space-y-6" role="main">
      <h1 className="text-2xl font-bold">
        {editId ? "Editar Evento" : "Gerenciar Eventos de Lazer"}
      </h1>

      {/* Formulário */}
      <section aria-labelledby="form-section">
        <h2 id="form-section" className="sr-only">Formulário de eventos</h2>
        <form onSubmit={handleSubmit} className="space-y-6 text-lg">
          <label htmlFor="tituloEvento" className="block font-bold text-black">
            Título do Evento
          </label>
          <input
            id="tituloEvento"
            type="text"
            value={tituloEvento}
            onChange={(e) => setTituloEvento(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            required
            aria-required="true"
          />

          <label htmlFor="tipoEvento" className="block font-bold text-black">
            Tipo de Evento
          </label>
          <input
            id="tipoEvento"
            type="text"
            value={tipoEvento}
            onChange={(e) => setTipoEvento(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            required
            aria-required="true"
          />

          <label htmlFor="descricao" className="block font-bold text-black">
            Descrição
          </label>
          <textarea
            id="descricao"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            required
            aria-required="true"
          />

          <label htmlFor="localizacao" className="block font-bold text-black">
            Localização
          </label>
          <input
            id="localizacao"
            type="text"
            value={localizacao}
            onChange={(e) => setLocalizacao(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            required
            aria-required="true"
          />

          <label htmlFor="acessibilidade" className="block font-bold text-black">
            Acessibilidade
          </label>
          <input
            id="acessibilidade"
            type="text"
            value={acessibilidade}
            onChange={(e) => setAcessibilidade(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
          />

          <label htmlFor="dataEvento" className="block font-bold text-black">
            Data do Evento
          </label>
          <input
            id="dataEvento"
            type="date"
            value={dataEvento}
            onChange={(e) => setDataEvento(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            required
            aria-required="true"
          />

          <label htmlFor="dataPublicacao" className="block font-bold text-black">
            Data de Publicação
          </label>
          <input
            id="dataPublicacao"
            type="date"
            value={dataPublicacao}
            onChange={(e) => setDataPublicacao(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
          />

          <label htmlFor="linkEvento" className="block font-bold text-black">
            Link do Evento
          </label>
          <input
            id="linkEvento"
            type="url"
            value={linkEvento}
            onChange={(e) => setLinkEvento(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            aria-label="Link externo para detalhes do evento"
          />

          <button
            type="submit"
            className="bg-blue-700 text-white px-6 py-3 rounded-lg text-xl font-bold hover:bg-blue-900"
            aria-label={editId ? "Salvar alterações do evento" : "Cadastrar novo evento"}
          >
            {editId ? "Salvar Alterações" : "Cadastrar Evento"}
          </button>
        </form>
      </section>

            {/* Lista de eventos */}
      <section aria-labelledby="lista-eventos">
        <h2 id="lista-eventos" className="sr-only">Lista de eventos cadastrados</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {eventos.map((evento) => (
            <div
              key={evento.id}
              className="border-4 border-black p-6 rounded-xl space-y-4 bg-white shadow-lg"
              role="article"
              aria-labelledby={`evento-${evento.id}-titulo`}
            >
              <h2
                id={`evento-${evento.id}-titulo`}
                className="font-extrabold text-xl text-black"
              >
                {evento.titulo_evento}
              </h2>
              <h3 className="text-lg text-gray-800">{evento.tipo_evento}</h3>
              <p className="text-lg text-gray-900">{evento.descricao}</p>
              <p className="text-lg">Localização: {evento.localizacao}</p>
              <p className="text-lg">Acessibilidade: {evento.acessibilidade}</p>
              <p className="text-lg">Data do Evento: {evento.data_evento}</p>
              <p className="text-lg">Publicado em: {evento.data_publicacao}</p>
              <a
                href={evento.link_evento}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 underline font-bold text-lg"
                aria-label={`Abrir detalhes do evento ${evento.titulo_evento}`}
              >
                🔗 Ver detalhes do evento
              </a>

              <div className="flex gap-4 mt-4">
                <button
                  onClick={() => handleEdit(evento)}
                  className="flex-1 bg-yellow-500 text-black px-4 py-3 rounded-lg text-lg font-bold hover:bg-yellow-600"
                  aria-label={`Editar evento ${evento.titulo_evento}`}
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => handleDelete(evento.id)}
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg text-lg font-bold hover:bg-red-800"
                  aria-label={`Deletar evento ${evento.titulo_evento}`}
                >
                  🗑️ Deletar
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}