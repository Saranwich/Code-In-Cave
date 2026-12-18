# Nested Maps

A map's value can be another map, such as `map[rune]map[string]int`. Initializing the outer map does **not** initialize the inner maps—every inner map starts out as `nil`.

```go
groups := make(map[string]map[string]int)
if groups["fruit"] == nil {
	groups["fruit"] = make(map[string]int)
}
groups["fruit"]["apple"]++
```

Always check and allocate the inner map on first use before writing to it, or Go will panic with assignment to a `nil` map.

## Assignment

Implement `getNameCounts(names []string) map[rune]map[string]int`:

- Group names by their first Unicode rune (`[]rune(name)[0]`), skipping any empty strings.
- Initialize each inner `map[string]int` before incrementing the count for `name`.
- Return the populated nested map (empty non-nil outer map if `names` is empty).
