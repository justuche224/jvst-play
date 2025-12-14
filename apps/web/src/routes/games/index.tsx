import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/games/")({
  component: GamesListComponent,
});

const GAMES = [
  {
    slug: "crossway",
    name: "Crossway",
    description:
      "Race your pieces across the board to reach your opponent's home. Strategic movement through the central circle is key to victory.",
    players: "2 players",
    duration: "5-15 min",
    available: true,
  },
  {
    slug: "coming-soon-1",
    name: "Coming Soon",
    description: "A new exciting game is in development. Stay tuned!",
    players: "TBD",
    duration: "TBD",
    available: false,
  },
  {
    slug: "coming-soon-2",
    name: "Coming Soon",
    description: "Another game is being designed. Check back later!",
    players: "TBD",
    duration: "TBD",
    available: false,
  },
];

function GamesListComponent() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Games</h1>
            <p className="text-muted-foreground">
              Browse and play our collection of games
            </p>
          </div>
          <Link to="/lobby">
            <Button variant="outline">Back to Lobby</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GAMES.map((game) => (
            <div
              key={game.slug}
              className={`p-6 rounded-lg border transition-all ${
                game.available
                  ? "bg-card border-border hover:border-primary/50 hover:shadow-lg"
                  : "bg-muted/30 border-border/50 opacity-60"
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold text-foreground">
                  {game.name}
                </h2>
                {game.available && (
                  <span className="px-2 py-1 bg-green-500/20 text-green-500 text-xs font-medium rounded">
                    Available
                  </span>
                )}
              </div>

              <p className="text-sm text-muted-foreground mb-4">
                {game.description}
              </p>

              <div className="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
                <span>{game.players}</span>
                <span>•</span>
                <span>{game.duration}</span>
              </div>

              {game.available ? (
                <Link to={`/games/${game.slug}`}>
                  <Button className="w-full">View Game</Button>
                </Link>
              ) : (
                <Button disabled className="w-full">
                  Coming Soon
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
