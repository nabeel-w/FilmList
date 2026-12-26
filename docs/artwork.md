# Artwork

The characters, the group scene and the film reel mascot were generated with ChatGPT for this project. They are original designs: do not add images based on real people, film stills or studio logos.

| File                                 | Used for                                     |
| ------------------------------------ | -------------------------------------------- |
| `public/characters/*.webp`           | Hero, feature cards, empty and missing pages |
| `public/characters/movie-night.webp` | Landing page banner                          |
| `public/characters/reel.webp`        | Logo, error page, titles without a poster    |
| `app/icon.png`, `public/icons/`      | Browser tab and installed app icons          |
| `app/opengraph-image.png`            | Preview when a link is shared                |

Share images for titles and other pages are drawn when needed by `components/share/ShareCard.tsx`, with PNG copies of the characters from `assets/share/`. `lib/share/host.ts` decides which friend presents a title, based on its genre.

The popcorn, clapperboard and film reel floating around the hero are not images. They are built from shapes in `components/hero/props-scene.ts`.

## Prompts

Use the same conversation for new images so that the style and the outfits stay the same.

**Characters.** One transparent sheet, cut into five files at the empty gaps:

> A character sheet for a movie-night website. Five original, friendly 3D characters in a soft clay toy style: big rounded heads, small bodies, simple happy faces, smooth matte materials, warm soft studio light. Five friends of different ethnicities, body types, ages (all adults) and styles: 1) a woman wearing an orange hijab hugging a big popcorn bucket, 2) a tall Black man with short twists and round glasses laughing and pointing up, 3) an East Asian woman with a black bob holding a TV remote in the air, 4) a South Asian man with a beard and a mustard hoodie holding a soda cup, 5) a red-haired woman with freckles who uses a wheelchair, waving. Clothing colours: orange #FF5722, amber, cream, black and soft lilac. Full bodies, all at the same scale, standing in one row with wide empty gaps between them. Fully transparent background, no shadows on the ground, no text, no logos. They must be original designs, not based on real people or existing characters. Wide landscape format.

**Group scene:**

> The same five friends in exactly the same clay toy style and outfits, now together at a movie night, laughing and having fun. Three of them share a big cosy orange sofa, the man with glasses leans over the back of the sofa throwing popcorn in the air, and the red-haired woman sits in her wheelchair beside the sofa with a blanket and a snack bowl. A small side table with a popcorn bucket and a soda. Popcorn pieces flying. Fully transparent background, nothing cut off at the edges, no text, no logos, no posters. Wide 3:2 landscape.

**Film reel mascot.** Cut out with a circular mask, because the background was not really transparent:

> One app icon object in the same clay toy style. A chunky, rounded orange (#FF5722) film reel with five round holes, seen straight from the front, with a small friendly smiling face in the centre. Very simple bold shapes so it is still readable at 32 pixels. Fully transparent background, no text, no shadow. Square 1:1 format.
