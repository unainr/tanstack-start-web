import { Link } from "@tanstack/react-router"
import { Check, Circle, Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { usePublishSalon, useSalonReadiness } from "../../hooks/use-salon-settings"

type PublishCardProps = {
  salon: { id: string; slug: string; isPublished: boolean }
}

export function PublishCard({ salon }: PublishCardProps) {
  const { data: ready } = useSalonReadiness(salon.id)
  const publish = usePublishSalon(salon.id)

  const items = [
    { done: ready?.hasService, label: "Add at least one service", to: "/salons/services" as const },
    { done: ready?.hasStaff, label: "Add at least one staff member", to: "/salons/staff" as const },
    { done: ready?.hasSlots, label: "Set your booking time slots", to: "/salons/slots" as const },
  ]
  const allDone = items.every((i) => i.done)
  const publicUrl = `${window.location.origin}/${salon.slug}`

  const toggle = (isPublished: boolean) =>
    publish.mutate(
      { isPublished },
      {
        onSuccess: () => toast.success(isPublished ? "Your salon is live" : "Your salon is offline"),
        onError: (error) => toast.error(error.message),
      },
    )

  const copyUrl = async () => {
    await navigator.clipboard.writeText(publicUrl)
    toast.success("Link copied")
  }

  return (
    <Card className="w-full sm:max-w-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Publish</CardTitle>
          <Badge variant={salon.isPublished ? "default" : "secondary"}>
            {salon.isPublished ? "Live" : "Draft"}
          </Badge>
        </div>
        <CardDescription>Customers can only open your booking page once it's published.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.label} className="flex items-center gap-2 text-sm">
              {item.done ? (
                <Check className="size-4 text-green-600" />
              ) : (
                <Circle className="size-4 text-muted-foreground" />
              )}
              {item.done ? (
                <span>{item.label}</span>
              ) : (
                <Link to={item.to} search={{ salonId: salon.id }} className="underline">
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>

        {salon.isPublished && (
          <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3">
            <span className="min-w-0 flex-1 truncate text-sm">{publicUrl}</span>
            <Button type="button" size="sm" variant="outline" onClick={copyUrl}>
              <Copy className="mr-2 size-4" /> Copy
            </Button>
          </div>
        )}
      </CardContent>

      <CardFooter>
        {salon.isPublished ? (
          <Button variant="outline" onClick={() => toggle(false)} disabled={publish.isPending}>
            Take offline
          </Button>
        ) : (
          <Button onClick={() => toggle(true)} disabled={!allDone || publish.isPending}>
            {publish.isPending ? "Publishing..." : "Publish salon"}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}