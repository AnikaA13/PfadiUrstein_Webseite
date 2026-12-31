# Notes for coding agents

## Styling: Tailwind first

This project uses Tailwind CSS v4. Do not write plain CSS declarations.

- **Templates:** style one-off elements with utility classes directly in the HTML.
- **CSS files:** only for styles that repeat (for example `.nav-link`) or that need a selector
  utilities cannot express. Write them with `@apply`:

  ```css
  @reference "../../../../styles.css";

  .nav-link {
    @apply flex items-center px-3 py-2 text-white rounded-md;
  }

  .nav-link:hover {
    @apply bg-[rgba(0,0,0,0.18)];
  }
  ```

- Every component CSS file starts with `@reference` pointing at `src/styles.css` (relative path).
  Without it `@apply` does not know the utilities. `src/styles.css` itself needs no `@reference`.
- Colours and fonts are tokens in `src/styles.css` (`:root` and `@theme`). Use them as
  `bg-(--background1)`, `text-(--urstein-red-ink)`, `font-serif`. Do not hard-code hex values that
  already have a token.
- If no utility exists, use an arbitrary value (`max-h-[calc(100dvh-3rem)]`) or an arbitrary
  property (`[transform:translate3d(0,0,0)]`) inside `@apply`.
- Shadows and outlines in component CSS: write `[box-shadow:...]` and `[outline:...]`, not
  `shadow-*` / `outline-*`. Through `@apply` those utilities add about 5 kB of helper CSS per file
  and break the component style budget in `angular.json` (warning 2 kB, error 4 kB).
- Delete rules that no longer match anything. Leave a component CSS file empty rather than keeping
  dead CSS.
- After changing styles run `npx ng build` and check the style budget lines in the output.

## Layout: bands, not wrapper cards

- A page is a photo header followed by full-width bands: `<app-band>` (red) and
  `<app-band tone="light">` (beige), alternating. The band supplies the centred column and the
  vertical padding, so content inside needs neither.
- Never wrap a whole page or a text section in a card, and never put a card inside a card.
- Cards (white, `rounded-xl shadow-md`) are only for repeated, separate items: Stufen, events,
  camps, products, people, downloads.
- If the last band of a page is light, give it `class="grow"` so it reaches down to the footer.
- A band that holds only a sentence or two gets the `compact` attribute (less space above and below).
- Text inherits its colour from the band. On a red band use a white button
  (`bg-white text-(--urstein-red-ink)`), on a light band the red one (`bg-(--background1) text-white`).

## Text and links

- Running text goes in an element with the class `prose-page` (line width, spacing, headings and
  lists, also for HTML that comes from WordPress). All paragraphs of a text page have the same size. `lead` (larger) is only for a sentence that stands alone.
- Never use a bare `underline` for a link. Use the classes from `src/styles.css`: `link` inside a
  sentence, `link-more` for a link that stands alone ("Zum Elternkomitee"), and add `link-light` on
  a red band. The main action of a page is a button, not a link.
- A text page is a grid: the text on the left, short facts and links in an `<aside>` on the right
  (see `src/app/shared/ui/information.component.ts`). Facts of an activity or camp are white tiles
  on a compact red band (see `src/app/shared/ui/detail.component.ts`).
- `app-header` takes an optional `lead` for a sentence under the page title.

## Forms and Stufen colours

- Form fields never get one-off styling. Use the classes from `src/styles.css`: `field` on `input`,
  `select` and `textarea`, `field-label` on the label, `choice` on a label that wraps a radio button.
- Each Stufe has one colour token (`--stufe-biber`, `--stufe-woelfe`, `--stufe-pfader`, `--stufe-pio`),
  read through `StufenService`. Use it only as a small accent (top edge of a card, a dot). Buttons
  stay in the brand red on every page.
- Visitors see Stufe names, never group names (Puma, Kelten). Each Stufe has one group today; if
  WordPress has several groups for a Stufe, their activities are shown together on one card.
