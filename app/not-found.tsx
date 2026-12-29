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
import { WineOffIcon } from "lucide-react"

export default function NotFound() {
  return (
    <Empty className="container-page py-24">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <WineOffIcon />
        </EmptyMedia>
        <EmptyTitle>Page not found</EmptyTitle>
        <EmptyDescription>
          We could not find what you were looking for.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link href="/explore">Explore wines</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
