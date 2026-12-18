# Make

When you already know how many elements a slice needs, use `make([]T, length)` to allocate its backing array in one shot. You can also pass an optional third argument for capacity: `make([]T, length, capacity)`.

```go
// length 4, capacity 4, initialized to zero values
readings := make([]float64, 4)
readings[0] = 98.6
```

Preallocating avoids repeated copies as a slice grows and lets you assign directly by index.

```go
// length 0, capacity 10
buffer := make([]int, 0, 10)
```

## Assignment

Implement `getMessageCosts(messages []string) []float64`:

- Preallocate a `[]float64` slice of length `len(messages)` using `make`.
- Fill each index `i` with `float64(len(messages[i])) * 0.01`.
- Return the populated slice.
