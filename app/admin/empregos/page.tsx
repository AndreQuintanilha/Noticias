"use client"

import { useState, useEffect } from "react"
import { db, auth } from "@/lib/firebase"
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore"
import { onAuthStateChanged, User } from "firebase/auth"
import { useRouter } from "next/navigation"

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

export default function AdminEmpregosPage() {
  const [empregos, setEmpregos] = useState<Emprego[]>([])
  const [tituloVaga, setTituloVaga] = useState("")
  const [empresa, setEmpresa] = useState("")
  const [descricao, setDescricao] = useState("")
  const [requisitos, setRequisitos] = useState("")
  const [localizacao, setLocalizacao] = useState("")
  const [tipoDeficiencia, setTipoDeficiencia] = useState("")
  const [dataPublicacao, setDataPublicacao] = useState("")
  const [linkCandidatura, setLinkCandidatura] = useState("")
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

  useEffect(() => {
    const load = async () => {
      await fetchEmpregos()
    }
    load()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editId) {
        const ref = doc(db, "empregos", editId)
        await updateDoc(ref, {
          titulo_vaga: tituloVaga,
          empresa,
          descricao,
          requisitos,
          localizacao,
          tipo_deficiencia: tipoDeficiencia,
          data_publicacao: dataPublicacao,
          link_candidatura: linkCandidatura,
        });
      window.alert("✏️ Emprego atualizado com sucesso!");

      } else {
        await addDoc(collection(db, "empregos"), {
          titulo_vaga: tituloVaga,
          empresa,
          descricao,
          requisitos,
          localizacao,
          tipo_deficiencia: tipoDeficiencia,
          data_publicacao: dataPublicacao,
          link_candidatura: linkCandidatura,
         });
      window.alert("✅ Emprego cadastrado com sucesso!");
    }

      setTituloVaga("")
      setEmpresa("")
      setDescricao("")
      setRequisitos("")
      setLocalizacao("")
      setTipoDeficiencia("")
      setDataPublicacao("")
      setLinkCandidatura("")
      setEditId(null)
      await fetchEmpregos()
    } catch (err) {
      console.error("Erro ao salvar vaga:", err)
      window.alert("❌ Erro ao salvar emprego. Tente novamente.");

    }
  };

  const handleEdit = (job: Emprego) => {
    setTituloVaga(job.titulo_vaga)
    setEmpresa(job.empresa)
    setDescricao(job.descricao)
    setRequisitos(job.requisitos)
    setLocalizacao(job.localizacao)
    setTipoDeficiencia(job.tipo_deficiencia)
    setDataPublicacao(job.data_publicacao)
    setLinkCandidatura(job.link_candidatura)
    setEditId(job.id)
  }

  const handleDelete = async (id: string) => {
    const confirmar = window.confirm("Deseja realmente excluir esta vaga?")
    if (!confirmar) return

    try {
      const ref = doc(db, "empregos", id)
      await deleteDoc(ref)
      await fetchEmpregos()
    } catch (err) {
      console.error("Erro ao deletar vaga:", err)
    }
  }

  if (!user) return null

  return (
    <main className="p-6 space-y-6" role="main">
      <h1 className="text-2xl font-bold">
        {editId ? "Editar Vaga" : "Gerenciar Vagas de Emprego"}
      </h1>

      {/* Formulário */}
      <section aria-labelledby="form-section">
        <h2 id="form-section" className="sr-only">Formulário de vagas</h2>
        <form onSubmit={handleSubmit} className="space-y-6 text-lg">
          <label htmlFor="tituloVaga" className="block font-bold text-black">
            Título da Vaga
          </label>
          <input
            id="tituloVaga"
            type="text"
            value={tituloVaga}
            onChange={(e) => setTituloVaga(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            required
            aria-required="true"
          />

          <label htmlFor="empresa" className="block font-bold text-black">
            Empresa
          </label>
          <input
            id="empresa"
            type="text"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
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

          <label htmlFor="requisitos" className="block font-bold text-black">
            Requisitos
          </label>
          <textarea
            id="requisitos"
            value={requisitos}
            onChange={(e) => setRequisitos(e.target.value)}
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
          />

                    <label htmlFor="tipoDeficiencia" className="block font-bold text-black">
            Tipo de Deficiência
          </label>
          <input
            id="tipoDeficiencia"
            type="text"
            value={tipoDeficiencia}
            onChange={(e) => setTipoDeficiencia(e.target.value)}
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

          <label htmlFor="linkCandidatura" className="block font-bold text-black">
            Link para Candidatura
          </label>
          <input
            id="linkCandidatura"
            type="url"
            value={linkCandidatura}
            onChange={(e) => setLinkCandidatura(e.target.value)}
            className="w-full border-2 border-black p-3 rounded-lg bg-white text-black"
            aria-label="Link externo para candidatura"
          />

          <button
            type="submit"
            className="bg-blue-700 text-white px-6 py-3 rounded-lg text-xl font-bold hover:bg-blue-900"
            aria-label={editId ? "Salvar alterações da vaga" : "Cadastrar nova vaga"}
          >
            {editId ? "Salvar Alterações" : "Cadastrar Vaga"}
          </button>
        </form>
      </section>

      {/* Lista de vagas */}
      <section aria-labelledby="lista-vagas">
        <h2 id="lista-vagas" className="sr-only">Lista de vagas cadastradas</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {empregos.map((job) => (
            <div
              key={job.id}
              className="border-4 border-black p-6 rounded-xl space-y-4 bg-white shadow-lg"
              role="article"
              aria-labelledby={`vaga-${job.id}-titulo`}
            >
              <h2 id={`vaga-${job.id}-titulo`} className="font-extrabold text-xl text-black">
                {job.titulo_vaga}
              </h2>
              <h3 className="text-lg text-gray-800">{job.empresa}</h3>
              <p className="text-lg text-gray-900">{job.descricao}</p>
              <p className="text-lg">Localização: {job.localizacao}</p>
              <p className="text-lg">Requisitos: {job.requisitos}</p>
              <p className="text-lg">Deficiência: {job.tipo_deficiencia}</p>
              <p className="text-lg">Publicado em: {job.data_publicacao}</p>
              <a
                href={job.link_candidatura}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 underline font-bold text-lg"
                aria-label={`Abrir link de candidatura para a vaga ${job.titulo_vaga}`}
              >
                🔗 Candidatar-se
              </a>

              <div className="flex gap-4 mt-4">
                <button
                  onClick={() => handleEdit(job)}
                  className="flex-1 bg-yellow-500 text-black px-4 py-3 rounded-lg text-lg font-bold hover:bg-yellow-600"
                  aria-label={`Editar vaga ${job.titulo_vaga}`}
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => handleDelete(job.id)}
                  className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg text-lg font-bold hover:bg-red-800"
                  aria-label={`Deletar vaga ${job.titulo_vaga}`}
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