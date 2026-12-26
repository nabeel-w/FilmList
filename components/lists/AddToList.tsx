"use client";

import { ListPlus, Plus } from "lucide-react";
import Link from "next/link";
import { useChange } from "@/components/forms/useChange";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setTitleOnList } from "@/lib/lists/actions";
import type { TitleRef } from "@/lib/watchlist/actions";

interface AddToListProps {
  title: TitleRef;
  lists: { id: string; name: string; added: boolean }[];
}

export default function AddToList({ title, lists }: AddToListProps) {
  const { pending, run } = useChange();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="lg" variant="outline">
          <ListPlus aria-hidden="true" />
          Add to list
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 w-64">
        {lists.map(({ id, name, added }) => (
          <DropdownMenuCheckboxItem
            key={id}
            className="min-h-11"
            checked={added}
            disabled={pending}
            onSelect={(event) => event.preventDefault()} // stays open, to choose several lists
            onCheckedChange={(wanted) => run(() => setTitleOnList(id, title, wanted))}
          >
            <span className="truncate">{name}</span>
          </DropdownMenuCheckboxItem>
        ))}
        {lists.length > 0 && <DropdownMenuSeparator />}
        <DropdownMenuItem className="min-h-11" asChild>
          <Link href="/lists/new">
            <Plus aria-hidden="true" />
            New list
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
