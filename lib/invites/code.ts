import "server-only";
import { randomInt } from "node:crypto";

const MOODS =
  "bouncy breezy bright bubbly cheery comfy cosy crispy curious daring dreamy epic fancy fizzy fluffy friendly funky giggly glowing golden happy jazzy jolly lively lucky magic mellow merry mighty minty neon perky plucky quirky salty silly snappy snazzy sparkly speedy spicy starry sunny sweet toasty twinkly velvet wacky witty zesty".split(
    " ",
  );
const PROPS =
  "actor armchair balcony blanket bucket camera candy caramel cinema clapper comedy cookie couch credits curtain cushion director encore fanfare film flick laughter marquee matinee movie musical nachos pillow pizza plot popcorn premiere pretzel projector reel remote scene script seat sequel sidekick snack sofa soda spotlight stage studio stunt ticket trailer".split(
    " ",
  );
/** No vowels, so no words by accident, and no characters that look alike. */
const LETTERS = "23456789bcdfghjkmnpqrstvwxz";
const SECRET_LENGTH = 8;

const pick = <T>(items: ArrayLike<T>) => items[randomInt(items.length)];

/**
 * Such as "cosy-popcorn-k7m2qxw4". The words are for fun. The ending alone has over 280 billion
 * possibilities, and wrong guesses are limited.
 */
export function createCode(): string {
  const secret = Array.from({ length: SECRET_LENGTH }, () => pick(LETTERS)).join("");
  return `${pick(MOODS)}-${pick(PROPS)}-${secret}`;
}

/** Accepts what people may type or paste. Returns null for anything that cannot be a code. */
export function readCode(value: string): string | null {
  const code = value.trim().toLowerCase();
  return new RegExp(`^[a-z]{3,10}-[a-z]{3,10}-[${LETTERS}]{${SECRET_LENGTH}}$`).test(code)
    ? code
    : null;
}
