package main

func getReminders(first, second, third string) ([3]string, [3]int) {
	reminders := [3]string{first, second, third}
	lengths := [3]int{
		len(first),
		len(first) + len(second),
		len(first) + len(second) + len(third),
	}
	return reminders, lengths
}
