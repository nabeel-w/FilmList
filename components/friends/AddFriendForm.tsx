"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addFriend } from "@/lib/friends/actions";
import { useChange } from "@/components/forms/useChange";

export default function AddFriendForm() {
  const { pending, run } = useChange();
  const [username, setUsername] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!username.trim()) return;
    run(
      () => addFriend(username),
      ({ name, relation }) => {
        setUsername("");
        toast.success(
          relation === "friends" ? `You and ${name} are friends now!` : `Request sent to ${name}`,
        );
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Label htmlFor="friend-username">Know their username?</Label>
      <div className="flex gap-2">
        <Input
          id="friend-username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="movie.fan"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={40}
          className="bg-card h-11 text-base md:text-base"
        />
        <Button type="submit" className="md:h-11" disabled={pending}>
          Send request
        </Button>
      </div>
    </form>
  );
}
