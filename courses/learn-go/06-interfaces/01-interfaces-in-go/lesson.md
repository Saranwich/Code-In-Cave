# Interfaces in Go

An interface defines a set of method signatures without any implementation. Accepting an interface parameter lets one function work seamlessly with any concrete type that provides those methods.

```go
type speaker interface {
	speak() string
}

func announce(s speaker) string {
	return "[LIVE] " + s.speak()
}
```

Any struct with a `speak() string` method can now be passed directly to `announce`.

## Assignment

Complete `sendMessage(msg message) (string, int)` so it handles any type satisfying the `message` interface:

- Call `msg.getMessage()` to obtain the message string.
- Compute the cost as `len(text) * 3`.
- Return both the message string and its integer cost.
