import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

export function NewsCard({ titulo }: { titulo: string }) {

  return (

    <Card>

      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
      </CardHeader>

      <CardContent>
        <p>Resumo da notícia...</p>
      </CardContent>

    </Card>

  )
}