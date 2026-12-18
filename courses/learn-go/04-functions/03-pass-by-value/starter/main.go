package main

func totalSends(sendsSoFar, sendsToAdd int) int {
	incrementSends(sendsSoFar, sendsToAdd)
	return sendsSoFar
}

func incrementSends(sendsSoFar, sendsToAdd int) {
	sendsSoFar = sendsSoFar + sendsToAdd
}
