# Anonymous Structs in Go

An anonymous struct declares its fields inline without defining a named type first. It is ideal for one-off data shapes such as test cases or temporary JSON payloads.

```go
point := struct {
	x int
	y int
}{
	x: 12,
	y: 45,
}
```

Use an anonymous struct only when the shape is needed once—if you reuse it elsewhere, give it a proper `type` name instead.

## Assignment

Complete `summarizeText(label, body string)` to return an anonymous struct summarizing the text:

- Return an anonymous struct with fields `label string` and `length int`.
- Set `label` to the `label` argument and `length` to `len(body)`.
