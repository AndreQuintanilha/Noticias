// app/bate-papo/[id]/SalaClient.tsx
"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { db } from "@/lib/firebase"
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  Timestamp,
  serverTimestamp,
  DocumentData,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
} from "firebase/firestore"

type Mensagem = {
  texto: string
  usuario: string
  createdAt: Timestamp
}

export default function SalaClient({ id }: { id: string }) {
  const router = useRouter()
  const [mensagem, setMensagem] = useState("")
  const [mensagens, setMensagens] = useState<Mensagem[]>([])
  const [usuarios, setUsuarios] = useState<string[]>([])
  const [apelido, setApelido] = useState("")

  // 🔎 Captura apelido da query string
  useEffect(() => {
    setTimeout(() => {
      const params = new URLSearchParams(window.location.search)
      const nick = params.get("apelido") || "Anônimo"
      setApelido(nick)
    }, 0)
  }, [])

  const usuarioAtual = apelido

  // 📥 Mensagens
  useEffect(() => {
    const q = query(
      collection(db, "salas", id as string, "mensagens"),
      orderBy("createdAt")
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const lista: Mensagem[] = snapshot.docs.map((doc) => {
        const data = doc.data() as DocumentData
        return {
          texto: data.texto,
          usuario: data.usuario,
          createdAt: data.createdAt,
        }
      })
      setMensagens(lista)
    })

    return () => unsubscribe()
  }, [id])

  // 👥 Usuários conectados + mensagens automáticas
  useEffect(() => {
    if (!usuarioAtual) return

    const usuarioRef = doc(db, "salas", id as string, "usuarios", usuarioAtual)

    const entrar = async () => {
      await setDoc(usuarioRef, { nome: usuarioAtual })
      await addDoc(collection(db, "salas", id as string, "mensagens"), {
        texto: `🔔 ${usuarioAtual} entrou na sala`,
        usuario: "Sistema",
        createdAt: serverTimestamp(),
      })
    }

    entrar()

    const unsubscribe = onSnapshot(
      collection(db, "salas", id as string, "usuarios"),
      (snapshot) => {
        setUsuarios(snapshot.docs.map((doc) => doc.id))
      }
    )

    return () => {
      deleteDoc(usuarioRef)
      addDoc(collection(db, "salas", id as string, "mensagens"), {
        texto: `🔔 ${usuarioAtual} saiu da sala`,
        usuario: "Sistema",
        createdAt: serverTimestamp(),
      })
      unsubscribe()
    }
  }, [id, usuarioAtual])

  const enviarMensagem = async () => {
    if (!mensagem.trim()) return

    const mensagensRef = collection(db, "salas", id as string, "mensagens")

    await addDoc(mensagensRef, {
      texto: mensagem,
      usuario: usuarioAtual,
      createdAt: serverTimestamp(),
    })

    setMensagem("")

    // 🔧 limpeza automática: mantém só as 100 mais recentes
    const todas = await getDocs(query(mensagensRef, orderBy("createdAt", "desc")))
    const antigas = todas.docs.slice(100)

    for (const msg of antigas) {
      await deleteDoc(msg.ref)
    }
  }

  const sairDaSala = async () => {
    const usuarioRef = doc(db, "salas", id as string, "usuarios", usuarioAtual)
    await deleteDoc(usuarioRef)
    await addDoc(collection(db, "salas", id as string, "mensagens"), {
      texto: `🔔 ${usuarioAtual} saiu da sala`,
      usuario: "Sistema",
      createdAt: serverTimestamp(),
    })
    router.push("/bate-papo")
  }

  return (
    <main className="h-screen flex" role="main" aria-label={`Sala de bate-papo ${id}`}>
      {/* Área principal */}
      <div className="flex-1 flex flex-col">
        <h1 className="p-4 text-xl font-bold" id="chat-title">
          Sala: {id} | Apelido: {apelido}
        </h1>

        {/* Lista de mensagens */}
        <section
          className="flex-1 overflow-y-auto p-4 space-y-2"
          aria-labelledby="messages-title"
        >
          <h2 id="messages-title" className="sr-only">Mensagens da sala</h2>
          {mensagens.map((msg, index) => (
            <div
              key={index}
              className={`p-2 rounded ${
                msg.usuario === "Sistema"
                  ? "bg-gray-200 italic text-sm"
                  : "bg-gray-100"
              }`}
              role="text"
              aria-label={`Mensagem de ${msg.usuario}`}
            >
              <span className="font-bold">{msg.usuario}:</span> {msg.texto}
            </div>
          ))}
        </section>

        {/* Input + botões */}
        <div className="p-4 border-t flex gap-2" aria-label="Área de envio de mensagens">
          <label htmlFor="mensagem" className="sr-only">Digite sua mensagem</label>
          <input
            id="mensagem"
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            className="flex-1 border rounded p-2"
            placeholder="Digite sua mensagem..."
            aria-required="true"
          />
          <button
            onClick={enviarMensagem}
            className="bg-blue-600 text-white px-4 rounded"
            aria-label="Enviar mensagem"
          >
            Enviar
          </button>
          <button
            onClick={sairDaSala}
            className="bg-red-600 text-white px-4 rounded"
            aria-label="Sair da sala"
          >
            Sair da sala
          </button>
        </div>
      </div>

      {/* Barra lateral de usuários */}
      <aside className="w-64 border-l p-4 bg-gray-50" aria-labelledby="users-title">
        <h2 id="users-title" className="font-bold mb-2">Usuários na sala</h2>
        <ul className="space-y-1">
          {usuarios.map((u) => (
            <li key={u} className="text-sm text-gray-700" aria-label={`Usuário conectado: ${u}`}>
              👤 {u}
            </li>
          ))}
        </ul>
      </aside>
    </main>
  )
}