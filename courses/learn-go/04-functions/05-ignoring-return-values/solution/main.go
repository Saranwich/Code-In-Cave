package main

func getNames() (string, string) {
	return "Ada", "Lovelace"
}

func getFirstName() string {
	firstName, _ := getNames()
	return firstName
}
