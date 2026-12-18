# Formatting Strings

The `fmt.Sprintf` function builds a formatted string using placeholder verbs instead of printing directly to the terminal. Common verbs include `%s` for strings, `%d` for integers, and `%.2f` for floats rounded to a fixed number of decimal places.

```go
user := "Nora"
count := 4
avg := 12.345
line := fmt.Sprintf("%s sent %d notes (avg %.2f)", user, count, avg)
// "Nora sent 4 notes (avg 12.35)"
```

Changing the number after the dot—such as `%.1f`—controls how many digits appear after the decimal point.

## Assignment

Implement `formatOpenRate` using `fmt.Sprintf`.

- Format `name` with `%s` and `openRate` rounded to 1 decimal place using `%.1f`.
- Return `"Hi <name>, your open rate is <rate> percent"`.
