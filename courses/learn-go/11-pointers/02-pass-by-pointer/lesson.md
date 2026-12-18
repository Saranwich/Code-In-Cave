# Pass by Pointer

Go passes struct arguments by value, meaning functions normally receive a copy. Pass a struct pointer (`*T`) when you want a function to update the caller's struct in place.

```go
type stats struct {
	runs int
}

func recordRun(s *stats) {
	s.runs++ // shorthand for (*s).runs++
}
```

Notice you do not need to write `(*s).runs`—Go automatically dereferences struct pointers when accessing fields with `.`.

## Assignment

Implement `analyzeMessage(a *Analytics, m Message)`:

- Increment `a.MessagesTotal` by `1`.
- If `m.Success` is `true`, increment `a.MessagesSucceeded` by `1`.
- Otherwise, increment `a.MessagesFailed` by `1`.
