package main

func processRecord(valid bool, log func(string)) string {
	log("opened")
	defer log("closed")

	if !valid {
		return "error"
	}

	log("processed")
	return "ok"
}
