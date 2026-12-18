# Append

The built-in `append` function adds one or more elements to the end of a slice and returns the updated slice. If the backing array runs out of room, Go automatically allocates a larger one and copies the data over.

```go
var items []string
items = append(items, "milk")
items = append(items, "eggs", "bread")
```

Always assign the result back to the same slice variable—calling `append` without saving its return value discards the update.

```go
nums := []int{1, 2}
more := []int{3, 4}
nums = append(nums, more...)
```

## Assignment

Implement `getDayCosts(costs []cost, day int) []float64`:

- Loop over `costs` and collect every `c.value` whose `c.day` equals `day` using `append`.
- Keep the matching values in their original order.
- Return an empty (or `nil`) slice if no entries match `day`.
