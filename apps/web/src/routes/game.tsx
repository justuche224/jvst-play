import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import {
  type GameState,
  type Position,
  type RepetitionRule,
  POSITION_COORDS,
  createInitialState,
  getValidMoves,
  getPieceOwner,
  makeMoveWithWarning,
  checkRepetition,
  forfeitGame,
} from "@/lib/game-logic";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/game")({
  component: GameComponent,
});

const CIRCLE_CENTER = { x: 250, y: 150 };
const CIRCLE_RADIUS = 90;

function GameBoard({
  state,
  onPositionClick,
  blockedPosition,
}: {
  state: GameState;
  onPositionClick: (pos: Position) => void;
  blockedPosition: Position | null;
}) {
  const validMoves = state.selectedPiece
    ? getValidMoves(state.selectedPiece, state)
    : [];

  const connections: [Position, Position][] = [
    ["L1", "L2"],
    ["L2", "L3"],
    ["L2", "CL"],
    ["R1", "R2"],
    ["R2", "R3"],
    ["R2", "CR"],
    ["CT", "CC"],
    ["CB", "CC"],
    ["CL", "CC"],
    ["CR", "CC"],
  ];

  return (
    <svg
      viewBox="0 0 500 300"
      className="w-full max-w-2xl border border-border rounded-lg bg-card"
    >
      {connections.map(([from, to]) => (
        <line
          key={`${from}-${to}`}
          x1={POSITION_COORDS[from].x}
          y1={POSITION_COORDS[from].y}
          x2={POSITION_COORDS[to].x}
          y2={POSITION_COORDS[to].y}
          stroke="currentColor"
          strokeWidth="2"
          className="text-muted-foreground"
        />
      ))}

      <circle
        cx={CIRCLE_CENTER.x}
        cy={CIRCLE_CENTER.y}
        r={CIRCLE_RADIUS}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-muted-foreground"
      />

      {(Object.keys(POSITION_COORDS) as Position[]).map((pos) => {
        const { x, y } = POSITION_COORDS[pos];
        const owner = getPieceOwner(pos, state);
        const isSelected = state.selectedPiece === pos;
        const isValidMove = validMoves.includes(pos);
        const isCurrentPlayerPiece = owner === state.currentPlayer;
        const isBlocked = blockedPosition === pos;

        return (
          <g
            key={pos}
            onClick={() => onPositionClick(pos)}
            className="cursor-pointer"
          >
            <circle
              cx={x}
              cy={y}
              r={isValidMove ? 18 : 16}
              fill={
                owner === "blue"
                  ? "#3b82f6"
                  : owner === "red"
                  ? "#ef4444"
                  : isBlocked
                  ? "rgba(239, 68, 68, 0.3)"
                  : isValidMove
                  ? "rgba(34, 197, 94, 0.3)"
                  : "transparent"
              }
              stroke={
                isSelected
                  ? "#fbbf24"
                  : isBlocked
                  ? "#ef4444"
                  : isValidMove
                  ? "#22c55e"
                  : isCurrentPlayerPiece && state.status === "playing"
                  ? "#94a3b8"
                  : "transparent"
              }
              strokeWidth={isSelected ? 4 : isBlocked ? 3 : isValidMove ? 3 : 2}
              strokeDasharray={isValidMove && !isBlocked ? "4 2" : "none"}
            />
            {owner && (
              <circle
                cx={x}
                cy={y}
                r={8}
                fill={owner === "blue" ? "#1d4ed8" : "#b91c1c"}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function RuleCheckboxes({
  enabledRules,
  onToggle,
}: {
  enabledRules: RepetitionRule[];
  onToggle: (rule: RepetitionRule) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 p-3 bg-muted/50 rounded-lg">
      <span className="text-sm font-medium text-muted-foreground">
        Repetition Rules:
      </span>
      <div className="flex items-center gap-2">
        <Checkbox
          id="warning"
          checked={enabledRules.includes("warning")}
          onCheckedChange={() => onToggle("warning")}
        />
        <Label htmlFor="warning" className="text-sm cursor-pointer">
          Warning
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="forfeit"
          checked={enabledRules.includes("forfeit")}
          onCheckedChange={() => onToggle("forfeit")}
        />
        <Label htmlFor="forfeit" className="text-sm cursor-pointer">
          Auto-forfeit
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="block"
          checked={enabledRules.includes("block")}
          onCheckedChange={() => onToggle("block")}
        />
        <Label htmlFor="block" className="text-sm cursor-pointer">
          Block move
        </Label>
      </div>
    </div>
  );
}

function GameComponent() {
  const [state, setState] = useState<GameState>(createInitialState);
  const [enabledRules, setEnabledRules] = useState<RepetitionRule[]>([
    "warning",
  ]);
  const [blockedPosition, setBlockedPosition] = useState<Position | null>(null);

  function toggleRule(rule: RepetitionRule) {
    setEnabledRules((prev) =>
      prev.includes(rule) ? prev.filter((r) => r !== rule) : [...prev, rule]
    );
  }

  function handlePositionClick(pos: Position) {
    if (state.status !== "playing") return;

    const owner = getPieceOwner(pos, state);

    if (state.selectedPiece) {
      const validMoves = getValidMoves(state.selectedPiece, state);

      if (validMoves.includes(pos)) {
        const repetitionCheck = checkRepetition(
          state.selectedPiece,
          pos,
          state,
          enabledRules
        );

        if (repetitionCheck.shouldForfeit) {
          toast.error(
            `${
              state.currentPlayer === "blue" ? "Blue" : "Red"
            } forfeits due to excessive repetition!`
          );
          setState(forfeitGame(state, state.currentPlayer));
          return;
        }

        if (repetitionCheck.shouldBlock) {
          setBlockedPosition(pos);
          toast.warning("Move blocked! This would cause repetition.");
          setTimeout(() => setBlockedPosition(null), 1000);
          return;
        }

        if (repetitionCheck.shouldWarn) {
          const warningCount =
            state.repetitionWarnings[state.currentPlayer] + 1;
          const maxWarnings = enabledRules.includes("forfeit") ? 3 : Infinity;
          toast.warning(
            `Warning: Repetitive move detected! (${warningCount}/${
              maxWarnings === Infinity ? "∞" : maxWarnings
            })`
          );
          setState(makeMoveWithWarning(state.selectedPiece, pos, state, true));
          return;
        }

        setState(makeMoveWithWarning(state.selectedPiece, pos, state, false));
        return;
      }

      if (owner === state.currentPlayer) {
        setState({ ...state, selectedPiece: pos });
        return;
      }

      setState({ ...state, selectedPiece: null });
      return;
    }

    if (owner === state.currentPlayer) {
      setState({ ...state, selectedPiece: pos });
    }
  }

  function handleReset() {
    setState(createInitialState());
    setBlockedPosition(null);
  }

  const isGameOver = state.status !== "playing";
  const isForfeit =
    state.status === "blue_forfeit" || state.status === "red_forfeit";

  return (
    <div className="min-h-screen bg-background p-4 flex flex-col items-center gap-6">
      <h1 className="text-2xl font-bold text-foreground">Board Game</h1>

      <div className="flex items-center gap-4">
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            state.currentPlayer === "blue" && state.status === "playing"
              ? "bg-blue-500/20 ring-2 ring-blue-500"
              : "bg-muted"
          }`}
        >
          <div className="w-4 h-4 rounded-full bg-blue-500" />
          <span className="text-foreground font-medium">Blue</span>
          {enabledRules.includes("warning") &&
            state.repetitionWarnings.blue > 0 && (
              <span className="text-xs text-amber-500">
                ({state.repetitionWarnings.blue} warnings)
              </span>
            )}
        </div>

        <span className="text-muted-foreground">vs</span>

        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            state.currentPlayer === "red" && state.status === "playing"
              ? "bg-red-500/20 ring-2 ring-red-500"
              : "bg-muted"
          }`}
        >
          <div className="w-4 h-4 rounded-full bg-red-500" />
          <span className="text-foreground font-medium">Red</span>
          {enabledRules.includes("warning") &&
            state.repetitionWarnings.red > 0 && (
              <span className="text-xs text-amber-500">
                ({state.repetitionWarnings.red} warnings)
              </span>
            )}
        </div>
      </div>

      {isGameOver && (
        <div
          className={`px-6 py-3 rounded-lg text-lg font-bold ${
            state.status === "blue_wins" || state.status === "red_forfeit"
              ? "bg-blue-500/20 text-blue-500"
              : "bg-red-500/20 text-red-500"
          }`}
        >
          {state.status === "blue_wins"
            ? "Blue Wins!"
            : state.status === "red_wins"
            ? "Red Wins!"
            : state.status === "blue_forfeit"
            ? "Red Wins! (Blue forfeited)"
            : "Blue Wins! (Red forfeited)"}
        </div>
      )}

      <RuleCheckboxes enabledRules={enabledRules} onToggle={toggleRule} />

      <GameBoard
        state={state}
        onPositionClick={handlePositionClick}
        blockedPosition={blockedPosition}
      />

      <div className="text-sm text-muted-foreground text-center max-w-md">
        {state.status === "playing" ? (
          state.selectedPiece ? (
            <span>
              Click a highlighted position to move, or click another piece
            </span>
          ) : (
            <span>Click one of your pieces to select it</span>
          )
        ) : (
          <span>
            Game over{isForfeit ? " by forfeit" : ""}! Click reset to play again
          </span>
        )}
      </div>

      <button
        onClick={handleReset}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
      >
        Reset Game
      </button>
    </div>
  );
}
