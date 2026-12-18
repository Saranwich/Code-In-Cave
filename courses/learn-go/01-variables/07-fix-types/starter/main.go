package main

func totalCost(messages int, costPerMessage float64) float64 {
	// Fix the mismatched types so this compiles and returns the exact total
	total := messages * costPerMessage
	return total
}
