# Prompt for the joshbaltzell.com assistant

Paste everything below the line into the AI that runs the blog.

---

I want to write a post for joshbaltzell.com about a browser game I built called **A Patch of Sky**. It's built on the first big picture from NASA's Nancy Grace Roman Space Telescope: a galaxy cluster called Abell 3128.

Lay it out like my post /pricing-and-repricing/. That post explains one idea at a time, with a small playable toy embedded in each section. Use the same embed block it uses for the lemonade toys:

- a `figure.game`
- the bar with the name, "Playable · v1" and "Open full page ↗"
- the poster with its Play button
- a 720px-tall iframe
- the keys caption

Copy that block from the existing post rather than writing a new one.

## Source material: read these first

The code and notes are on GitHub at **https://github.com/joshbaltzell/Browser-Games**, on the branch **`roman-scale-prototype`**:

- `docs/research/patch-of-sky-blog-kit.md`: the four toys, their upload folders, the caption keys and the credit line
- `docs/research/patch-of-sky-facts.md`: every number in the game, where it comes from and how to word it. Use only the numbers in this file. Don't round them differently or add new ones without telling me.
- `games/patch-of-sky/`: the game itself, if you want to check what a toy shows

## Structure: chapters

Write the post as four chapters, one idea each. Each chapter has one toy, embedded in the middle:

1. **How small is it?** (toy `patch-of-sky-1-how-small`)
   - This picture of hundreds of thousands of galaxies covers a patch of sky only about two full Moons wide.
   - Covering the whole sky takes about 200,000 full Moons, or about 70,000 patches like this one.
2. **What's in it** (toy `patch-of-sky-2-zoom-in`)
   - Zoom in. About 300,000 galaxies, and maybe 3 quadrillion stars.
   - Nearly every smudge is a galaxy, not a star.
3. **Old light** (toy `patch-of-sky-3-old-light`)
   - The picture isn't a single moment. One star's light left around 1870, the cluster's 800 million years ago, and a quasar's 11.4 billion years ago.
   - Looking deeper means looking further back in time.
4. **Is anyone out there?** (toy `patch-of-sky-4-anyone-out-there`)
   - Take all those stars, apply the odds, and ask how many civilizations ever reached space in this patch alone.
   - The reader sets the odds.

For each chapter:

- **Before the toy:** a short lead-in of two to four short paragraphs, setting up the one idea and saying what to try ("Press Play and keep pressing Enter…").
- **After the toy:** a short beat on what the reader just saw and why it matters. Lead into the next chapter.
- **Pacing:** keep the chapters short, and let the toys carry the wonder.
- **Opening:** a hook that works without any astronomy background.
- **Closing:** a short ending, a link to the full game ("Open the whole thing ↗") and the credit line from the blog kit.

## Getting the facts right

- The patch is **56 × 38 arcminutes**. NASA's caption says 64 × 46, but the coordinates in NASA's own image file, checked against Gaia star positions, say 56 × 38. A one-line footnote is enough.
- For anything beyond the cluster, write **"its light left X ago"**, never "X light-years away". Space has stretched since the light left, so the object is much farther away now.
- Galaxy and star counts are estimates. Say "about" and "maybe" where the fact sheet does.
- Chapter 4 counts civilizations that **ever** reached space over all of history, not ones that exist now. Most of the odds are guesses, and the toy says so.

## What I need from you

1. Start with an **outline**: a title, three title options, the chapter headings, and one sentence for what each chapter's prose says. Wait for my OK.
2. Then write the **full draft** with the four embed blocks in place. Use these paths:
   - iframe: `/wp-content/uploads/toys/<toy>/v1/index.html`
   - posters: `poster-<toy>-dark.jpg` and `poster-<toy>-light.jpg`, wherever the lemonade posters live
3. Then give me an **upload checklist**: which zip goes in which folder, and which posters to upload. I have the zips and posters built locally.

Match my voice in the pricing post: plain words, short sentences, curious rather than lecturing.
