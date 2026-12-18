# Select

The `select` statement lets a goroutine wait on multiple channel operations at once, proceeding with whichever case is ready first.

If multiple cases are ready at the same time, Go picks one at random. Setting a closed channel variable to `nil` disables its `case` in future iterations:

```go
for chA != nil || chB != nil {
	select {
	case v, ok := <-chA:
		if !ok {
			chA = nil
			continue
		}
		handleA(v)
	case v, ok := <-chB:
		if !ok {
			chB = nil
			continue
		}
		handleB(v)
	}
}
```

Without disabling a closed channel, `select` would keep receiving zero values from it immediately.

## Assignment

Complete `logMessages(chEmails, chSMS chan string) []string`:

- Use `select` to read messages from both `chEmails` and `chSMS` until both channels are closed.
- Append `"email: " + msg` for each email and `"sms: " + msg` for each SMS.
- Return the slice of collected log entries once both channels have been drained.
