# Micro-frontends examples

Code examples for the
[hexagonal architecture for micro-frontends](https://philparsons.co.uk/blog/ports-and-adapters-for-micro-frontends/)
series. Each `part-*` folder holds the code for one post, and the posts include
it with the `example` shortcode, so what's tested here is what's published.

`shell` is a fake of the shell's packages (`@shell/api`, `@shell/messages` and
`@shell/notifications`) for the examples to build and test against.

```sh
pnpm --filter @examples/micro-frontends typecheck
pnpm --filter @examples/micro-frontends test
```
