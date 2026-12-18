# Memory Layout

The Go compiler aligns each struct field to a multiple of its size by inserting hidden padding bytes. Ordering fields from largest to smallest eliminates wasted gaps and reduces memory footprint.

```go
type loose struct {
	flagA bool  // 1 byte + 7 padding
	count int64 // 8 bytes
	flagB bool  // 1 byte + 7 padding  -> 24 bytes total
}

type tight struct {
	count int64 // 8 bytes
	flagA bool  // 1 byte
	flagB bool  // 1 byte + 6 padding  -> 16 bytes total
}
```

Use `unsafe.Sizeof` to measure the exact byte size of any struct type.

## Assignment

Optimize the memory layout of `stats` in `main.go`:

- Keep all five fields (`isActive bool`, `views int64`, `tier int8`, `score float64`, `verified bool`) with their exact names and types.
- Reorder the fields from largest to smallest so `unsafe.Sizeof(stats{})` is at most `24` bytes.
