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
