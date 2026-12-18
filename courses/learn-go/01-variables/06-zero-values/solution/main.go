package main

func defaultSettings() (int, float64, bool, string) {
	var maxRetries int
	var timeout float64
	var debug bool
	var endpoint string

	return maxRetries, timeout, debug, endpoint
}
