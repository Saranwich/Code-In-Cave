package main

func totalCost(messages int, costPerMessage float64) float64 {
	total := float64(messages) * costPerMessage
	return total
}
