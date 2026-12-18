# Runes and String Encoding

Go stores strings as sequences of UTF-8 encoded bytes, where a single Unicode character—called a `rune`—can take between 1 and 4 bytes.

Because of this, `len(s)` counts raw **bytes**, while `utf8.RuneCountInString(s)` counts actual **characters**:

```go
word := "café"
bytes := len(word)                    // 5 bytes ('é' takes 2 bytes)
runes := utf8.RuneCountInString(word) // 4 runes
```

Always use `unicode/utf8` when measuring character length on user-facing text that may contain accented letters, non-Latin scripts, or emoji.

## Assignment

Complete `countBytesAndRunes` so it measures both the byte length and the Unicode character count of `s`.

- Return `len(s)` as the first value (byte count).
- Return `utf8.RuneCountInString(s)` as the second value (rune count).
