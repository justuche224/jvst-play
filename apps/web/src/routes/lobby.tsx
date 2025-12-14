import { authClient } from "@/lib/auth-client";
import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/lobby")({
  component: LobbyComponent,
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

const GAMES = [
  {
    slug: "crossway",
    name: "Crossway",
    description: "Race your pieces to the opponent's side",
    available: true,
  },
  {
    slug: "coming-soon-1",
    name: "Coming Soon",
    description: "New game in development",
    available: false,
  },
  {
    slug: "coming-soon-2",
    name: "Coming Soon",
    description: "New game in development",
    available: false,
  },
];

function LobbyComponent() {
  const { session } = Route.useRouteContext();
  const [roomCode, setRoomCode] = useState("");

  function handleQuickJoin() {
    if (roomCode.length === 6) {
      window.location.href = `/room/${roomCode.toUpperCase()}`;
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back, {session.data?.user.name}!
            </h1>
            <p className="text-muted-foreground">Choose a game to play</p>
          </div>
          <Link to="/profile">
            <Button variant="outline" size="sm">
              Profile
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES.map((game) => (
            <div
              key={game.slug}
              className={`p-6 rounded-lg border transition-colors ${
                game.available
                  ? "bg-card border-border hover:border-primary/50 cursor-pointer"
                  : "bg-muted/50 border-border/50 opacity-60"
              }`}
            >
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {game.name}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {game.description}
              </p>
              {game.available ? (
                <Link to="/games/crossway">
                  <Button className="w-full">Play</Button>
                </Link>
              ) : (
                <Button disabled className="w-full">
                  Coming Soon
                </Button>
              )}
            </div>
          ))}
        </div>

        <div className="p-6 rounded-lg border border-border bg-card">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Quick Join
          </h2>
          <div className="flex gap-2 max-w-sm">
            <Input
              placeholder="Enter room code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              maxLength={6}
              className="font-mono uppercase"
            />
            <Button onClick={handleQuickJoin} disabled={roomCode.length !== 6}>
              Join
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Enter a 6-character room code to join a game
          </p>
        </div>

        <div className="p-6 rounded-lg border border-border bg-card">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Recent Matches
          </h2>
          <p className="text-sm text-muted-foreground italic">
            No recent matches yet. Start playing!
          </p>
        </div>
      </div>
    </div>
  );
}
