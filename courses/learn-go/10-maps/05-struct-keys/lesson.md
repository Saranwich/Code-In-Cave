# Struct Keys

Instead of juggling nested maps, Go lets you use any comparable struct directly as a map key. As long as every field supports `==` (like `string`, `int`, or `bool`), the struct works as a clean composite key.

```go
type coord struct {
	x, y int
}

visited := make(map[coord]bool)
visited[coord{x: 2, y: 5}] = true
```

A single flat map removes nil inner-map checks and makes lookups easier to read.

## Assignment

Implement `recordHit(hits map[pageVisit]int, path, country string)`:

- Create a `pageVisit` key from `path` and `country`.
- Increment its count in `hits` by `1`.
