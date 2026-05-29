"use client"
import { useState, useEffect } from "react"
import { db, auth } from "@/lib/firebase"
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, getDoc, query, orderBy } from "firebase/firestore"
import { onAuthStateChanged, User } from "firebase/auth"
import { useRouter } from "next/navigation"

type Noticia = {
  id: string
  titulo: string
  imagem: string
  texto: string
  resumoTexto: string
  destaque?: boolean
}

export default function AdminNoticiasPage() {
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [titulo, setTitulo] = useState("")
  const [imagem, setImagem] = useState("")
  const [texto, setTexto] = useState("")
  const [resumoTexto, setResumoTexto] = useState("")
  const [destaque, setDestaque] = useState(false)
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
      setNoticias(data)
    } catch (err) {
      console.error("Erro ao buscar notícias:", err)
    }
  }

    useEffect(() => {
  const load = async () => {
    await fetchNoticias()
  }
  load()
}, [])

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    if (editId) {
      const ref = doc(db, "noticias", editId);
      await updateDoc(ref, { titulo, imagem, texto, resumoTexto, destaque });
      window.alert("✏️ Notícia atualizada com sucesso!");
    } else {
      if (noticias.length >= 10) {
        window.alert("⚠️ Limite de 10 notícias atingido!");
        return;
      }
      await addDoc(collection(db, "noticias"), {
        titulo,
        imagem,
        texto,
        resumoTexto,
        destaque,
      });
      window.alert("✅ Notícia cadastrada com sucesso!");
    }

    // limpar os campos
    setTitulo("");
    setImagem("");
    setTexto("");
    setResumoTexto("");
    setDestaque(false);
    setEditId(null);

    await fetchNoticias();
  } catch (err) {
    console.error("Erro ao salvar notícia:", err);
    window.alert("❌ Erro ao salvar notícia. Tente novamente.");
  }
};

const handleEdit = (n: Noticia) => {
  setTitulo(n.titulo);
  setImagem(n.imagem);
  setTexto(n.texto);
  setResumoTexto(n.resumoTexto);
  setDestaque(n.destaque || false);
  setEditId(n.id);
  window.alert(`✏️ Editando notícia: "${n.titulo}"`);
};

  const handleDelete = async (id: string) => {
    const confirmar = window.confirm("Deseja realmente excluir esta notícia?")
    if (!confirmar) return
    try {
      const ref = doc(db, "noticias", id)
      await deleteDoc(ref)
      await fetchNoticias()
    } catch (err) {
      console.error("Erro ao deletar notícia:", err)
    }
  }

  if (!user) return null

  return (
    <main className="p-6 space-y-6" role="main" aria-label="Página de administração de notícias">
      <h1 className="text-2xl font-bold" id="page-title">
        {editId ? "Editar Notícia" : "Gerenciar Notícias"}
      </h1>

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="space-y-6 text-lg" aria-labelledby="form-title">
        <h2 id="form-title" className="sr-only">Formulário de cadastro e edição de notícias</h2>

        <label htmlFor="titulo" className="block font-bold text-black">
          Título
          <input
            id="titulo"
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            aria-required="true"
          />
        </label>

        <label htmlFor="imagem" className="block font-bold text-black">
          URL da Imagem
          <input
            id="imagem"
            type="text"
            value={imagem}
            onChange={(e) => setImagem(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
          />
        </label>

        <label htmlFor="texto" className="block font-bold text-black">
          Texto completo
          <textarea
            id="texto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            aria-required="true"
          />
        </label>

        <label htmlFor="resumo" className="block font-bold text-black">
          Resumo
          <textarea
            id="resumo"
            value={resumoTexto}
            onChange={(e) => setResumoTexto(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
          />
        </label>

        <label className="flex items-center gap-3 font-bold text-black">
          <input
            type="checkbox"
            checked={destaque}
            onChange={(e) => setDestaque(e.target.checked)}
            aria-label="Marcar notícia como destaque"
          />
          Destaque (primeira notícia)
        </label>

        <button
          type="submit"
          className="bg-blue-700 text-white px-6 py-3 rounded-lg text-xl font-bold hover:bg-blue-900"
          aria-label={editId ? "Salvar alterações da notícia" : "Cadastrar nova notícia"}
        >
          {editId ? "Salvar Alterações" : "Cadastrar Notícia"}
        </button>
      </form>

      {/* Lista de notícias */}
      <section aria-labelledby="news-list-title">
        <h2 id="news-list-title" className="sr-only">Lista de notícias cadastradas</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {noticias.map((n) => (
            <article
              key={n.id}
              className="border-4 border-black p-6 rounded-xl space-y-4 bg-white shadow-lg"
              role="article"
              aria-labelledby={`news-${n.id}-title`}
            >
              {n.imagem && (
                <img
                  src={n.imagem}
                  alt={`Imagem da notícia: ${n.titulo}`}
                  className="w-full h-48 object-cover rounded-lg border-2 border-black"
                />
              )}
              <h3 id={`news-${n.id}-title`} className="font-extrabold text-xl text-black">
                {n.titulo}
              </h3>
              <p className="text-lg text-gray-900">{n.resumoTexto}</p>
              {n.destaque && (
                <span className="text-lg font-bold text-red-700 bg-yellow-200 px-2 py-1 rounded">
                  Destaque
                </span>
              )}
              <div className="flex gap-4 mt-4">
                <button
                  onClick={() => handleEdit(n)}
                  className="flex-1 bg-yellow-500 text-black px-4 py-3 rounded-lg text-lg font-bold hover:bg-yellow-600"
                  aria-label={`Editar notícia ${n.titulo}`}
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => handleDelete(n.id)}
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg text-lg font-bold hover:bg-red-800"
                  aria-label={`Deletar notícia ${n.titulo}`}
                >
                  🗑️ Deletar
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}