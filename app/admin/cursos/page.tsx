"use client"

import { useState, useEffect } from "react"
import { db, auth } from "@/lib/firebase"
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore"
import { onAuthStateChanged, User } from "firebase/auth"
import { useRouter } from "next/navigation"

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

export default function AdminCursosPage() {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [tituloCurso, setTituloCurso] = useState("")
  const [instituicao, setInstituicao] = useState("")
  const [descricao, setDescricao] = useState("")
  const [duracao, setDuracao] = useState("")
  const [modalidade, setModalidade] = useState("")
  const [acessibilidade, setAcessibilidade] = useState("")
  const [dataInicio, setDataInicio] = useState("")
  const [dataFim, setDataFim] = useState("")
  const [dataPublicacao, setDataPublicacao] = useState("")
  const [linkInscricao, setLinkInscricao] = useState("")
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

  useEffect(() => {
    const load = async () => {
      await fetchCursos()
    }
    load()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editId) {
        await updateDoc(doc(db, "cursos", editId), {
          titulo_curso: tituloCurso,
          instituicao,
          descricao,
          duracao,
          modalidade,
          acessibilidade,
          data_inicio: dataInicio,
          data_fim: dataFim,
          data_publicacao: dataPublicacao,
          link_inscricao: linkInscricao,
        });
      window.alert("✏️ Curso atualizado com sucesso!");

      } else {
        await addDoc(collection(db, "cursos"), {
          titulo_curso: tituloCurso,
          instituicao,
          descricao,
          duracao,
          modalidade,
          acessibilidade,
          data_inicio: dataInicio,
          data_fim: dataFim,
          data_publicacao: dataPublicacao,
          link_inscricao: linkInscricao,
        });
      window.alert("✅ Curso cadastrado com sucesso!");

      }
      setTituloCurso("")
      setInstituicao("")
      setDescricao("")
      setDuracao("")
      setModalidade("")
      setAcessibilidade("")
      setDataInicio("")
      setDataFim("")
      setDataPublicacao("")
      setLinkInscricao("")
      setEditId(null)
     
      await fetchCursos();
    } catch (err) {
      console.error("Erro ao salvar curso:", err);
      window.alert("❌ Erro ao salvar curso. Tente novamente.");
  }
};


  const handleEdit = (curso: Curso) => {
    setTituloCurso(curso.titulo_curso)
    setInstituicao(curso.instituicao)
    setDescricao(curso.descricao)
    setDuracao(curso.duracao)
    setModalidade(curso.modalidade)
    setAcessibilidade(curso.acessibilidade)
    setDataInicio(curso.data_inicio)
    setDataFim(curso.data_fim)
    setDataPublicacao(curso.data_publicacao)
    setLinkInscricao(curso.link_inscricao)
    setEditId(curso.id)

    window.alert(`✏️ Curso "${curso.titulo_curso}" atualizado com sucesso!`);
};



  const handleDelete = async (id: string) => {
    const confirmar = window.confirm("Deseja realmente excluir este curso?")
    if (!confirmar) return
    try {
      await deleteDoc(doc(db, "cursos", id))
      await fetchCursos()
    } catch (err) {
      console.error("Erro ao deletar curso:", err)
    }
  }

  if (!user) return null

  return (
    <main className="p-6 space-y-6" role="main">
      <h1 className="text-2xl font-bold">
        {editId ? "Editar Curso" : "Gerenciar Cursos"}
      </h1>

      {/* Formulário */}
      <section aria-labelledby="form-section">
        <h2 id="form-section" className="sr-only">Formulário de cursos</h2>
        <form onSubmit={handleSubmit} className="space-y-6 text-lg">
          <label htmlFor="tituloCurso" className="block font-bold text-black">
            Título do Curso
          </label>
          <input
            id="tituloCurso"
            type="text"
            value={tituloCurso}
            onChange={(e) => setTituloCurso(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            required
            aria-required="true"
          />

          <label htmlFor="instituicao" className="block font-bold text-black">
            Instituição
          </label>
          <input
            id="instituicao"
            type="text"
            value={instituicao}
            onChange={(e) => setInstituicao(e.target.value)}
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

          <label htmlFor="duracao" className="block font-bold text-black">
            Duração
          </label>
          <input
            id="duracao"
            type="text"
            value={duracao}
            onChange={(e) => setDuracao(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
          />

          <label htmlFor="modalidade" className="block font-bold text-black">
            Modalidade
          </label>
          <input
            id="modalidade"
            type="text"
            value={modalidade}
            onChange={(e) => setModalidade(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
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

                    <label htmlFor="dataInicio" className="block font-bold text-black">
            Data de Início
          </label>
          <input
            id="dataInicio"
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
          />

          <label htmlFor="dataFim" className="block font-bold text-black">
            Data de Fim
          </label>
          <input
            id="dataFim"
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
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

          <label htmlFor="linkInscricao" className="block font-bold text-black">
            Link de Inscrição
          </label>
          <input
            id="linkInscricao"
            type="url"
            value={linkInscricao}
            onChange={(e) => setLinkInscricao(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            aria-label="Link externo para inscrição no curso"
          />

          <button
            type="submit"
            className="bg-blue-700 text-white px-6 py-3 rounded-lg text-xl font-bold hover:bg-blue-900"
            aria-label={editId ? "Salvar alterações do curso" : "Cadastrar novo curso"}
          >
            {editId ? "Salvar Alterações" : "Cadastrar Curso"}
          </button>
        </form>
      </section>

      {/* Lista de cursos */}
      <section aria-labelledby="lista-cursos">
        <h2 id="lista-cursos" className="sr-only">Lista de cursos cadastrados</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cursos.map((curso) => (
            <div
              key={curso.id}
              className="border-4 border-black p-6 rounded-xl space-y-4 bg-white shadow-lg"
              role="article"
              aria-labelledby={`curso-${curso.id}-titulo`}
            >
              <h2 id={`curso-${curso.id}-titulo`} className="font-extrabold text-xl text-black">
                {curso.titulo_curso}
              </h2>
              <h3 className="text-lg text-gray-800">{curso.instituicao}</h3>
              <p className="text-lg text-gray-900">{curso.descricao}</p>
              <p className="text-lg">Duração: {curso.duracao}</p>
              <p className="text-lg">Modalidade: {curso.modalidade}</p>
              <p className="text-lg">Acessibilidade: {curso.acessibilidade}</p>
              <p className="text-lg">Início: {curso.data_inicio} | Fim: {curso.data_fim}</p>
              <p className="text-lg">Publicado em: {curso.data_publicacao}</p>
              <a
                href={curso.link_inscricao}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 underline font-bold text-lg"
                aria-label={`Abrir link de inscrição para o curso ${curso.titulo_curso}`}
              >
                🔗 Inscreva-se
              </a>

              <div className="flex gap-4 mt-4">
                <button
                  onClick={() => handleEdit(curso)}
                  className="flex-1 bg-yellow-500 text-black px-4 py-3 rounded-lg text-lg font-bold hover:bg-yellow-600"
                  aria-label={`Editar curso ${curso.titulo_curso}`}
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => handleDelete(curso.id)}
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg text-lg font-bold hover:bg-red-800"
                  aria-label={`Deletar curso ${curso.titulo_curso}`}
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