package main

func totalSends(sendsSoFar, sendsToAdd int) int {
	sendsSoFar = incrementSends(sendsSoFar, sendsToAdd)
	return sendsSoFar
}

func incrementSends(sendsSoFar, sendsToAdd int) int {
	sendsSoFar = sendsSoFar + sendsToAdd
	return sendsSoFar
}
