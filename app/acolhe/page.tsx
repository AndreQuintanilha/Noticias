"use client"

import Link from "next/link"


export default function Home() {
  return (
    <main className="space-y-10">

      {/* HERO */}
      <section className="bg-gray-100 rounded-lg p-10 text-center">
        <h1 className="text-4xl font-bold mb-4">
          Bem-vindo ao ACOLHE
        </h1>

        <p className="text-gray-600 max-w-2xl text-xl mx-auto mb-6">
          Portal de informações, direitos e oportunidades para pessoas
          com deficiência. Aqui você encontra notícias, cursos,
          leis, inclusão social e mercado de trabalho.
        </p>

        
      </section>

      {/* SEÇÕES */}
      <section className="grid md:grid-cols-3 gap-6">
                <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-2">Notícias</h2>
          <p className="text-gray-600 mb-4">
            Acompanhe as últimas notícias sobre inclusão e acessibilidade.
          </p>
          <Link href="/noticias" className="text-blue-600 font-semibold">
            Ver notícias →
          </Link>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-2">Informações</h2>
          <p className="text-gray-600 mb-4">
            Conheça leis, direitos e benefícios garantidos para PCD.
          </p>
          <Link href="/informacoes" className="text-blue-600 font-semibold">
            Ver direitos →
          </Link>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-2">Empregos</h2>
          <p className="text-gray-600 mb-4">
            Descubra oportunidades e programas de inclusão profissional.
          </p>
          <Link href="/empregos" className="text-blue-600 font-semibold">
            Ver oportunidades →
          </Link>
        </div>
                
        

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-2">Lazer</h2>
          <p className="text-gray-600 mb-4">
            Atividades culturais, eventos acessíveis e turismo inclusivo.
          </p>
          <Link href="/lazer" className="text-blue-600 font-semibold">
            Explorar →
          </Link>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-2">Cursos</h2>
          <p className="text-gray-600 mb-4">
            Cursos gratuitos e profissionalizantes para inclusão no mercado.
          </p>
          <Link href="/cursos" className="text-blue-600 font-semibold">
            Ver cursos →
          </Link>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-2">Bate-Papo Social</h2>
          <p className="text-gray-600 mb-4">
            Espaço para interação e troca de experiências entre usuários.
          </p>
          <Link href="/bate-papo" className="text-blue-600 font-semibold">
            Participar →
          </Link>
        </div>

      </section>

    </main>
  )
}