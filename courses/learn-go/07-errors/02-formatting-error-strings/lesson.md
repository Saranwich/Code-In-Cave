# Formatting Error Strings

Generic messages like `"failed"` make bugs painful to trace. `fmt.Errorf` formats dynamic context—such as IDs, prices, or usernames—directly into an `error` using standard `fmt` verbs.

```go
func reserveSeat(seat string, price float64, taken bool) error {
	if taken {
		return fmt.Errorf("seat %s ($%.2f) is already booked", seat, price)
	}
	return nil
}
```

Use `%.2f` to format currency to two decimal places and `%v` for a value's default representation.

## Assignment

Complete `formatSMSError(cost float64, recipient string) error` using `fmt.Errorf`:

- Import `"fmt"` and return an `error` created with `fmt.Errorf`.
- Match the exact format: `"SMS that costs $%.2f to be sent to '%v' can not be sent"`.
