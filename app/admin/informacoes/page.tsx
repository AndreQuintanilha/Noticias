"use client"

import { useState, useEffect } from "react"
import { db, auth } from "@/lib/firebase"
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore"
import { onAuthStateChanged, User } from "firebase/auth"
import { useRouter } from "next/navigation"

type Informacao = {
  id: string
  titulo: string
  subtitulo: string
  descricao: string
}

export default function AdminInformacoesPage() {
  const [informacoes, setInformacoes] = useState<Informacao[]>([])
  const [titulo, setTitulo] = useState("")
  const [subtitulo, setSubtitulo] = useState("")
  const [descricao, setDescricao] = useState("")
  const [editId, setEditId] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (!currentUser) {
        router.replace("/")
      }
    })
    return () => unsubscribe()
  }, [router])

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

  useEffect(() => {
    const load = async () => {
      await fetchInformacoes()
    }
    load()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    if (editId) {
      const ref = doc(db, "informacoes", editId);
      await updateDoc(ref, { titulo, subtitulo, descricao });
      window.alert("✏️ Informação atualizada com sucesso!");
    } else {
      await addDoc(collection(db, "informacoes"), { titulo, subtitulo, descricao });
      window.alert("✅ Informação cadastrada com sucesso!");
    }

    // limpar os campos
    setTitulo("");
    setSubtitulo("");
    setDescricao("");
    setEditId(null);

    await fetchInformacoes();
  } catch (err) {
    console.error("Erro ao salvar informação:", err);
    window.alert("❌ Erro ao salvar informação. Tente novamente.");
  }
};

const handleEdit = (info: Informacao) => {
  setTitulo(info.titulo);
  setSubtitulo(info.subtitulo);
  setDescricao(info.descricao);
  setEditId(info.id);

  window.alert(`✏️ Editando informação: "${info.titulo}"`);
};

  const handleDelete = async (id: string) => {
    const confirmar = window.confirm("Deseja realmente excluir esta informação?")
    if (!confirmar) return

    try {
      const ref = doc(db, "informacoes", id)
      await deleteDoc(ref)
      await fetchInformacoes()
    } catch (err) {
      console.error("Erro ao deletar informação:", err)
    }
  }

  if (!user) return null

  return (
    <main className="p-6 space-y-6" role="main">
      <h1 className="text-2xl font-bold">
        {editId ? "Editar Informação" : "Gerenciar Informações"}
      </h1>

      {/* Formulário */}
      <section aria-labelledby="form-section">
        <h2 id="form-section" className="sr-only">Formulário de informações</h2>
        <form onSubmit={handleSubmit} className="space-y-6 text-lg">
          <label htmlFor="titulo" className="block font-bold text-black">
            Título
          </label>
          <input
            id="titulo"
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            required
            aria-required="true"
          />

          <label htmlFor="subtitulo" className="block font-bold text-black">
            Subtítulo
          </label>
          <input
            id="subtitulo"
            type="text"
            value={subtitulo}
            onChange={(e) => setSubtitulo(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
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

          <button
            type="submit"
            className="bg-blue-700 text-white px-6 py-3 rounded-lg text-xl font-bold hover:bg-blue-900"
            aria-label={editId ? "Salvar alterações da informação" : "Cadastrar nova informação"}
          >
            {editId ? "Salvar Alterações" : "Cadastrar Informação"}
          </button>
        </form>
      </section>

      {/* Lista de informações */}
      <section aria-labelledby="lista-informacoes">
        <h2 id="lista-informacoes" className="sr-only">Lista de informações cadastradas</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {informacoes.map((info) => (
            <div
              key={info.id}
              className="border-4 border-black p-6 rounded-xl space-y-4 bg-white shadow-lg"
              role="article"
              aria-labelledby={`info-${info.id}-titulo`}
            >
              <h2 id={`info-${info.id}-titulo`} className="font-extrabold text-xl text-black">
                {info.titulo}
              </h2>
              <h3 className="text-lg text-gray-800">{info.subtitulo}</h3>
              <p className="text-lg text-gray-900">{info.descricao}</p>

              <div className="flex gap-4 mt-4">
                <button
                  onClick={() => handleEdit(info)}
                  className="flex-1 bg-yellow-500 text-black px-4 py-3 rounded-lg text-lg font-bold hover:bg-yellow-600"
                  aria-label={`Editar informação ${info.titulo}`}
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => handleDelete(info.id)}
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg text-lg font-bold hover:bg-red-800"
                  aria-label={`Deletar informação ${info.titulo}`}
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