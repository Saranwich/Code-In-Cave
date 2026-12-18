# User Input Validation

Guard functions validate untrusted input at the start of a request and return clear errors right away. Early returns keep validation rules linear and easy to extend.

```go
func validateHandle(handle string) error {
	if len(handle) == 0 {
		return errors.New("handle cannot be empty")
	}
	if len(handle) > 20 {
		return errors.New("handle exceeds 20 characters")
	}
	return nil
}
```

## Assignment

Implement `validateStatus(status string) error` to enforce status message rules:

- If `status` is empty, return an error with message `"status cannot be empty"`.
- If `len(status) > 140`, return an error with message `"status exceeds 140 characters"`.
- Otherwise return `nil`.
