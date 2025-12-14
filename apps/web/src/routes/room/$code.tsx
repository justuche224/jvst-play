import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

export const Route = createFileRoute("/room/$code")({
  component: RoomJoinComponent,
});

function RoomJoinComponent() {
  const { code } = Route.useParams();
  const navigate = useNavigate();
  const [inputCode, setInputCode] = useState(code || "");
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    if (code && code.length === 6) {
      handleJoin(code);
    }
  }, [code]);

  function handleJoin(roomCode: string) {
    if (roomCode.length !== 6) return;

    setIsValidating(true);

    setTimeout(() => {
      navigate({ to: `/play/crossway/online/${roomCode.toUpperCase()}` });
    }, 500);
  }

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Join Game</h1>
          <p className="text-muted-foreground mt-2">
            Enter the 6-character room code to join
          </p>
        </div>

        <div className="flex flex-col items-center gap-6">
          <InputOTP
            maxLength={6}
            value={inputCode}
            onChange={(value) => setInputCode(value.toUpperCase())}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} className="w-12 h-14 text-xl" />
              <InputOTPSlot index={1} className="w-12 h-14 text-xl" />
              <InputOTPSlot index={2} className="w-12 h-14 text-xl" />
              <InputOTPSlot index={3} className="w-12 h-14 text-xl" />
              <InputOTPSlot index={4} className="w-12 h-14 text-xl" />
              <InputOTPSlot index={5} className="w-12 h-14 text-xl" />
            </InputOTPGroup>
          </InputOTP>

          <Button
            onClick={() => handleJoin(inputCode)}
            disabled={inputCode.length !== 6 || isValidating}
            className="w-full"
          >
            {isValidating ? "Joining..." : "Join Room"}
          </Button>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground mb-4">
            Don't have a code? Create your own room
          </p>
          <Button
            variant="outline"
            onClick={() => navigate({ to: "/play/crossway/online" })}
          >
            Create Room
          </Button>
        </div>
      </div>
    </div>
  );
}
