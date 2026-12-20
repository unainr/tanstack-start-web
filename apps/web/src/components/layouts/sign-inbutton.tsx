import { Show, SignInButton, UserButton } from "@clerk/tanstack-react-start";
import { Link } from "@tanstack/react-router";

import { Button } from "#/components/ui/button";
import { cn } from "#/lib/utils";

export const SignInButtonClerk = () => {
  return (
    <>
      <Show when="signed-out">
        <Link to='/sign-in/$'>
          <Button
            className={cn(
              "h-9.5 rounded-full px-4 text-sm font-medium shadow-none",
              "transition-colors hover:opacity-90",
            )}
          >
            Get Started
          </Button>
        </Link>
      </Show>

      <Show when="signed-in">
        <div className="flex items-center gap-2">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "size-8",
              },
            }}
          />
          <Button
            variant="outline"
            asChild
            className="h-9.5 rounded-full px-4 text-sm font-medium shadow-none"
          >
            <Link to="/salons">Dashboard</Link>
          </Button>
        </div>
      </Show>
    </>
  );
};