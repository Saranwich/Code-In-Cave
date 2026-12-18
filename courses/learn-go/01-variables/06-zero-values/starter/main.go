package main

func defaultSettings() (int, float64, bool, string) {
	// Replace these with uninitialized var declarations so they use Go's zero values
	maxRetries := 3
	timeout := 5.5
	debug := true
	endpoint := "localhost"

	return maxRetries, timeout, debug, endpoint
}
