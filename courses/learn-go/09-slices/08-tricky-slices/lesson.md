# Tricky Slices

Appending to a subslice that still has spare capacity (`len < cap`) writes directly into its shared backing array. That silently overwrites elements visible to other slices pointing at the same memory.

```go
orig := []int{1, 2, 3, 4}
sub := orig[:2] // len 2, cap 4 (shares orig's backing array)

bad := append(sub, 99)
// orig is now []int{1, 2, 99, 4}!
```

To append safely without side effects, allocate a fresh slice and copy into it (or use a three-index slice `sub[:len(sub):len(sub)]` to force a new allocation).

```go
out := make([]int, len(sub), len(sub)+1)
copy(out, sub)
out = append(out, 99) // orig stays untouched
```

## Assignment

Fix `appendSafe(base []int, extra int) []int` so it never mutates `base`'s backing array:

- Return a new slice containing every element of `base` followed by `extra`.
- Leave any backing array shared by `base` completely unchanged, even when `cap(base) > len(base)`.
- Handle `nil` or empty `base` slices cleanly.
