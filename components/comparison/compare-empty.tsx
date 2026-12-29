import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { ScaleIcon } from "lucide-react"

type Props = {
  title: string
  description: string
}

export default function CompareEmpty({ title, description }: Props) {
  return (
    <Empty className="container-page py-24">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ScaleIcon />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link href="/explore">Explore wines</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
