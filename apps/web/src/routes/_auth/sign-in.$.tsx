import { createFileRoute } from '@tanstack/react-router'
import { SignIn } from "@clerk/tanstack-react-start"

export const Route = createFileRoute('/_auth/sign-in/$')({
  component: Page,
})

function Page() {
  return <SignIn />
}
