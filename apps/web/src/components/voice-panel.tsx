import { useEffect, useRef, useState } from "react"
import VapiImport from "@vapi-ai/web"
import { Loader2, Mic, PhoneOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { client } from "@/lib/hono"
import { env } from "#/lib/env"

// Runtime class: unwraps the CJS/ESM interop shape so `new Vapi()` works
const Vapi: typeof VapiImport = (VapiImport as any).default ?? VapiImport
type Vapi = InstanceType<typeof VapiImport>

type Line = { role: "user" | "assistant"; text: string }
type Status = "idle" | "connecting" | "live"

export function VoicePanel({ slug }: { slug: string }) {
  const vapiRef = useRef<Vapi | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [speaking, setSpeaking] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const key = env.vapiKey
    if (!key) {
      setError("Voice booking isn't configured yet.")
      return
    }
    const vapi = new Vapi(key)
    vapiRef.current = vapi

    vapi.on("call-start", () => setStatus("live"))
    vapi.on("call-end", () => {
      setStatus("idle")
      setSpeaking(false)
    })
    vapi.on("speech-start", () => setSpeaking(true))
    vapi.on("speech-end", () => setSpeaking(false))
    vapi.on("message", (m: any) => {
      if (m.type === "transcript" && m.transcriptType === "final" && m.transcript) {
        setLines((prev) => [...prev, { role: m.role, text: m.transcript }])
      }
    })
    vapi.on("error", (e: unknown) => {
      console.error("Vapi error", e)
      setError("The call stopped unexpectedly. Please try again.")
      setStatus("idle")
    })

    return () => {
      vapi.stop()
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [lines])

  const start = async () => {
    setError(null)
    setLines([])
    setStatus("connecting")
    try {
      const res = await (client.api.public.salons[":slug"] as any).voice.session.$post({ param: { slug } })
      if (!res.ok) throw new Error("session failed")
      const { assistant } = await res.json()
      await vapiRef.current?.start(assistant as unknown as Parameters<Vapi["start"]>[0])
    } catch (e) {
      console.error(e)
      setError("Couldn't start the call. Please allow microphone access and try again.")
      setStatus("idle")
    }
  }

  const stop = () => vapiRef.current?.stop()

  return (
    <div className="rounded-lg border">
      <div className="flex flex-col items-center gap-3 p-6 text-center">
        <div
          className={
            "flex size-16 items-center justify-center rounded-full " +
            (status === "live"
              ? speaking
                ? "animate-pulse bg-primary text-primary-foreground"
                : "bg-primary/20 text-primary"
              : "bg-muted text-muted-foreground")
          }
        >
          {status === "connecting" ? <Loader2 className="size-7 animate-spin" /> : <Mic className="size-7" />}
        </div>

        <p className="text-sm text-muted-foreground">
          {status === "idle" && "Tap to talk to our receptionist and book an appointment."}
          {status === "connecting" && "Connecting..."}
          {status === "live" && (speaking ? "Receptionist is speaking..." : "Listening...")}
        </p>

        {status === "live" ? (
          <Button variant="destructive" onClick={stop}>
            <PhoneOff className="mr-2 size-4" /> End call
          </Button>
        ) : (
          <Button onClick={start} disabled={status === "connecting"}>
            <Mic className="mr-2 size-4" /> Start voice booking
          </Button>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      {lines.length > 0 && (
        <div className="max-h-56 space-y-2 overflow-y-auto border-t p-4 text-sm">
          {lines.map((l, i) => (
            <p key={i} className={l.role === "user" ? "text-right" : "text-left text-muted-foreground"}>
              {l.text}
            </p>
          ))}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  )
}