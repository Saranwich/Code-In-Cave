# The Error Interface

Go handles failures explicitly as ordinary values rather than throwing exceptions. Any type implementing the built-in `error` interface (`Error() string`) can be returned as a function's final return value.

```go
func loadConfig(path string) (string, error) {
	data, err := readFile(path)
	if err != nil {
		return "", err
	}
	return data, nil
}
```

A `nil` error means the call succeeded; checking `if err != nil` right away keeps the happy path flat and readable.

## Assignment

Complete `sendSMSToCouple(msgToCustomer, msgToSpouse string) (int, error)` using the provided `sendSMS` helper:

- Call `sendSMS(msgToCustomer)`; if `err != nil`, return `0, err`.
- Call `sendSMS(msgToSpouse)`; if `err != nil`, return `0, err`.
- When both succeed, return the combined cost and `nil`.
