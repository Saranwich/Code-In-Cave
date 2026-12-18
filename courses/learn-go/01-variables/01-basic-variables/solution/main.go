package main

func createProfile() (int, float64, bool, string) {
	var smsLimit int = 100
	var costPerSMS float64 = 0.05
	var hasPermission bool = true
	var username string = "gopher"

	return smsLimit, costPerSMS, hasPermission, username
}
