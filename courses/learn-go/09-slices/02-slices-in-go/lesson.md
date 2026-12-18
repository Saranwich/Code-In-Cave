# Slices in Go

Slices are dynamically-sized views built on top of arrays. You create one with the syntax `arr[low:high]`, which includes index `low` and stops right before index `high`.

```go
nums := [5]int{10, 20, 30, 40, 50}
middle := nums[1:4] // []int{20, 30, 40}
```

Omitting `low` starts at `0`, omitting `high` goes to the end, and `arr[:]` slices the entire array.

```go
head := nums[:2] // []int{10, 20}
all := nums[:]   // []int{10, 20, 30, 40, 50}
```

## Assignment

Complete `getPlanMessages(plan string, messages [3]string) ([]string, error)` by slicing the `messages` array:

- If `plan` is `"pro"`, return a slice containing all 3 messages and a `nil` error.
- If `plan` is `"free"`, return a slice containing only the first 2 messages and a `nil` error.
- For any other plan, return `nil` and a non-nil error.
