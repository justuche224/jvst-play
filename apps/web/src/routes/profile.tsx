import { authClient } from "@/lib/auth-client";
import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/profile")({
  component: ProfileComponent,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      redirect({
        to: "/",
        throw: true,
      });
    }
    return { session };
  },
});

function ProfileComponent() {
  const { session } = Route.useRouteContext();
  const user = session.data?.user;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <Link to="/lobby">
          <Button variant="ghost" size="sm">
            ← Back to Lobby
          </Button>
        </Link>

        <div className="text-center">
          <div className="w-24 h-24 bg-primary/20 rounded-full mx-auto mb-4 flex items-center justify-center">
            <span className="text-3xl font-bold text-primary">
              {user?.name?.charAt(0).toUpperCase() || "?"}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{user?.name}</h1>
          <p className="text-muted-foreground">{user?.email}</p>
        </div>

        <div className="p-6 bg-card border border-border rounded-lg">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Account Info
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="text-foreground">{user?.name || "Not set"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email</span>
              <span className="text-foreground">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">User ID</span>
              <span className="text-foreground font-mono text-xs">
                {user?.id}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-lg">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Game Statistics
          </h2>
          <p className="text-sm text-muted-foreground italic">
            Statistics tracking coming soon!
          </p>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-foreground">0</div>
              <div className="text-xs text-muted-foreground">Games Played</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-green-500">0</div>
              <div className="text-xs text-muted-foreground">Wins</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-red-500">0</div>
              <div className="text-xs text-muted-foreground">Losses</div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-card border border-border rounded-lg">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Match History
          </h2>
          <p className="text-sm text-muted-foreground italic">
            No matches played yet. Start playing to see your history!
          </p>
        </div>

        <Button
          variant="destructive"
          className="w-full"
          onClick={() => authClient.signOut()}
        >
          Sign Out
        </Button>
      </div>
    </div>
  );
}
