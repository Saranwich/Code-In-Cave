# Custom Constraints

Any Go interface can serve as a **type constraint**, letting a generic function call the interface's methods on values of type `T`.

This lets callers pass a concrete slice like `[]invoice` directly—without converting it to `[]biller` first:

```go
type labeler interface {
	Label() string
}

func collectLabels[T labeler](items []T) []string {
	out := make([]string, 0, len(items))
	for _, item := range items {
		out = append(out, item.Label())
	}
	return out
}
```

At compile time, Go rejects any type argument that does not implement the required methods.

## Assignment

Complete `totalCost[T biller](items []T) float64`:

- Iterate through `items` and call `item.Charge()` on each element.
- Sum all charges and return the total as a `float64`.
- Return `0` when `items` is empty.
