# Comparable Constraint

The `any` constraint does not allow `==` or `!=` because types like slices and maps cannot be compared directly in Go.

Use the built-in `comparable` constraint whenever a generic function needs equality checks:

```go
func indexOf[T comparable](items []T, target T) int {
	for i, item := range items {
		if item == target {
			return i
		}
	}
	return -1
}
```

Numbers, strings, booleans, pointers, and structs with comparable fields all satisfy `comparable`.

## Assignment

Complete `contains[T comparable](items []T, target T) bool`:

- Iterate over `items` and compare each element with `target` using `==`.
- Return `true` as soon as a match is found.
- Return `false` if `target` does not appear in `items`.
