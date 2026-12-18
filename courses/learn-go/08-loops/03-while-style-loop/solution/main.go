package main

func getMaxMessagesToSend(costMultiplier float64, maxCostInPennies int) int {
	count := 0
	totalCost := 0.0
	nextCost := 1.0
	for totalCost+nextCost <= float64(maxCostInPennies) {
		totalCost += nextCost
		nextCost *= costMultiplier
		count++
	}
	return count
}
