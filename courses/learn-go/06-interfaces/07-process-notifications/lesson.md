# Process Notifications

Interfaces and type switches shine together when routing heterogeneous events through a single handler. Shared behavior lives on the interface while type-specific fields are read inside each switch branch.

```go
type event interface {
	severity() int
}

func routeEvent(e event) (string, int) {
	switch v := e.(type) {
	case diskEvent:
		return v.mountPath, v.severity()
	default:
		return "", 0
	}
}
```

## Assignment

Complete the `importance() int` methods and `processNotification(n notification) (string, int)`:

- `directMessage.importance()` returns `50` if `isUrgent` is `true`, otherwise `priorityLevel`.
- `groupMessage.importance()` returns `priorityLevel`, and `systemAlert.importance()` returns `100`.
- `processNotification(n)` uses a type switch to return `(senderUsername, importance)`, `(groupName, importance)`, or `(alertCode, importance)`—and `("", 0)` for anything else.
