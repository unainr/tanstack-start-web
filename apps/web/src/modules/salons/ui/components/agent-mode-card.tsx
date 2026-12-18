import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useUpdateAgentMode } from "../../hooks/use-salon-settings"

type AgentMode = "chat" | "voice" | "disabled"

const MODES: { value: AgentMode; title: string; description: string }[] = [
  { value: "chat", title: "Chat agent", description: "Customers type to the AI receptionist on your booking page." },
  { value: "voice", title: "Voice agent", description: "Customers talk to the AI receptionist from your booking page." },
  { value: "disabled", title: "Disabled", description: "No AI receptionist. Your page shows your contact details instead." },
]

export function AgentModeCard({ salonId, agentMode }: { salonId: string; agentMode: AgentMode }) {
  const { mutate, isPending } = useUpdateAgentMode(salonId)

  return (
    <Card className="w-full sm:max-w-2xl">
      <CardHeader>
        <CardTitle>AI receptionist</CardTitle>
        <CardDescription>Choose one. Chat and voice can't run at the same time.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={agentMode}
          disabled={isPending}
          onValueChange={(value) =>
            mutate(
              { agentMode: value as AgentMode },
              {
                onSuccess: () => toast.success("Receptionist updated"),
                onError: (error) => toast.error(error.message),
              },
            )
          }
          className="space-y-3"
        >
          {MODES.map((mode) => (
            <Label
              key={mode.value}
              htmlFor={`mode-${mode.value}`}
              className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 has-data-[state=checked]:border-primary"
            >
              <RadioGroupItem id={`mode-${mode.value}`} value={mode.value} className="mt-1" />
              <div>
                <p className="font-medium">{mode.title}</p>
                <p className="text-sm font-normal text-muted-foreground">{mode.description}</p>
              </div>
            </Label>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  )
}