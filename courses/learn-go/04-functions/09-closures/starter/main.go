package main

func adder() func(int) int {
	// Return a closure that accumulates a running sum across calls
	return func(x int) int {
		return 0
	}
}
