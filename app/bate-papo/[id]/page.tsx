// app/bate-papo/[id]/page.tsx
import SalaClient from "./SalaClient"

export async function generateStaticParams() {
  return [
    { id: "sala1" },
    { id: "sala2" },
    { id: "sala3" },
    { id: "sala4" },
  ]
}

export default function SalaPage({ params }: { params: { id: string } }) {
  return (
    <main
      role="main"
      aria-label={`Página da sala de bate-papo ${params.id}`}
      className="min-h-screen"
    >
      <SalaClient id={params.id} />
    </main>
  )
}