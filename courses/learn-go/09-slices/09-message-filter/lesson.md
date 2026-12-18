# Message Filter

A common slice pattern in Go is filtering: walk an input slice with `range` and `append` matching items into a new result slice.

```go
func filterEven(nums []int) []int {
	var evens []int
	for _, n := range nums {
		if n%2 == 0 {
			evens = append(evens, n)
		}
	}
	return evens
}
```

Building a new slice keeps the caller's original slice intact and preserves the relative order of matching items.

## Assignment

Implement `filterByType(messages []message, kind string) []message`:

- Iterate through `messages` and collect every message whose `kind` matches the requested type (`"text"`, `"media"`, or `"link"`).
- Preserve the original order of matching messages.
- Return an empty (or `nil`) slice if no messages match.
