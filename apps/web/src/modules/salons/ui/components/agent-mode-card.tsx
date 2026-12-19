import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { CheckCircle2, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useUpdateAgentMode } from "../../hooks/use-salon-settings"
import { useBillingStatus, useStartCheckout } from "#/hooks/use-billing"

type AgentMode = "chat" | "voice" | "disabled"

const MODES: { value: AgentMode; title: string; description: string }[] = [
  { value: "chat", title: "Chat agent", description: "Customers type to the AI receptionist on your booking page." },
  { value: "voice", title: "Voice agent", description: "Customers talk to the AI receptionist from your booking page." },
  { value: "disabled", title: "Disabled", description: "No AI receptionist. Your page shows your contact details instead." },
]

type Props = { salonId: string; agentMode: AgentMode; confirming?: boolean }

export function AgentModeCard({ salonId, agentMode, confirming = false }: Props) {
  const { mutate, isPending } = useUpdateAgentMode(salonId)
  const { data: billing, refetch, isFetching } = useBillingStatus(confirming)
  const checkout = useStartCheckout()

  const canUseVoice = Boolean(billing?.pro)

  // stop waiting after 60 seconds so the spinner can never run forever
  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => {
    if (!confirming || canUseVoice || timedOut) return
    const t = setTimeout(() => setTimedOut(true), 60_000)
    return () => clearTimeout(t)
  }, [confirming, canUseVoice, timedOut])

  // show a success message once, right after the payment is confirmed
  const [justUpgraded, setJustUpgraded] = useState(false)
  const toasted = useRef(false)
  useEffect(() => {
    if (confirming && canUseVoice && !toasted.current) {
      toasted.current = true
      setJustUpgraded(true)
      toast.success("Payment confirmed. Welcome to Pro!")
    }
  }, [confirming, canUseVoice])

  const waitingForPayment = confirming && !canUseVoice && !timedOut
  const paymentNotConfirmed = confirming && !canUseVoice && timedOut

  return (
    <Card className="w-full sm:max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          AI receptionist
          {canUseVoice && <Badge>Pro</Badge>}
        </CardTitle>
        <CardDescription>Choose one. Chat and voice can't run at the same time.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {canUseVoice && (
          <div className="flex items-start gap-3 rounded-lg border border-green-600/30 bg-green-600/10 p-4">
            <CheckCircle2 className="mt-0.5 size-5 text-green-600" />
            <div>
              <p className="font-medium">
                {justUpgraded ? "Payment successful. Pro is now active." : "Pro is active."}
              </p>
              <p className="text-sm text-muted-foreground">
                Voice agent is unlocked. Select it below to turn it on for your booking page.
              </p>
            </div>
          </div>
        )}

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
          {MODES.map((mode) => {
            const locked = mode.value === "voice" && !canUseVoice && agentMode !== "voice"
            return (
              <Label
                key={mode.value}
                htmlFor={`mode-${mode.value}`}
                className={
                  "flex items-start gap-3 rounded-lg border p-4 has-data-[state=checked]:border-primary " +
                  (locked ? "cursor-not-allowed opacity-60" : "cursor-pointer")
                }
              >
                <RadioGroupItem id={`mode-${mode.value}`} value={mode.value} disabled={locked} className="mt-1" />
                <div className="space-y-1">
                  <p className="flex items-center gap-2 font-medium">
                    {mode.title}
                    {mode.value === "voice" && !canUseVoice && <Badge variant="secondary">Pro</Badge>}
                  </p>
                  <p className="text-sm font-normal text-muted-foreground">{mode.description}</p>
                </div>
              </Label>
            )
          })}
        </RadioGroup>

        {waitingForPayment && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Confirming your payment...
          </p>
        )}

        {paymentNotConfirmed && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 text-sm">
            <p>We couldn't confirm your payment yet.</p>
            <Button
              variant="outline"
              size="sm"
              disabled={isFetching}
              onClick={() => {
                setTimedOut(false)
                refetch()
              }}
            >
              {isFetching ? "Checking..." : "Check again"}
            </Button>
          </div>
        )}

        {!canUseVoice && !waitingForPayment && !paymentNotConfirmed && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-4">
            <div>
              <p className="font-medium">Unlock voice with Pro</p>
              <p className="text-sm text-muted-foreground">$25 / month, includes 40 voice calls.</p>
            </div>
            <Button
              onClick={() => checkout.mutate({ salonId }, { onError: (e) => toast.error(e.message) })}
              disabled={checkout.isPending}
            >
              {checkout.isPending ? "Opening checkout..." : "Upgrade to Pro"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}