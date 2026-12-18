# Empty Struct

An empty struct `struct{}` holds no fields and occupies zero bytes of memory. Go developers pair it with a map (`map[K]struct{}`) to build lightweight sets when only key membership matters.

```go
seen := make(map[string]struct{})
seen["go"] = struct{}{}
seen["go"] = struct{}{}

_, exists := seen["go"] // true
count := len(seen)      // 1
```

Because `struct{}{}` adds zero storage overhead per value, it signals intent more clearly than `map[string]bool`.

## Assignment

Use `struct{}` to verify its zero size and count unique strings:

- Implement `uniqueCount(items []string) int` using a `map[string]struct{}` to return the number of distinct values.
- Implement `emptyStructSize() uintptr` returning `unsafe.Sizeof(struct{}{})`.
