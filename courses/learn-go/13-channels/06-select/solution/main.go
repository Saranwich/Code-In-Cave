package main

func logMessages(chEmails, chSMS chan string) []string {
	var logs []string
	for chEmails != nil || chSMS != nil {
		select {
		case msg, ok := <-chEmails:
			if !ok {
				chEmails = nil
				continue
			}
			logs = append(logs, "email: "+msg)
		case msg, ok := <-chSMS:
			if !ok {
				chSMS = nil
				continue
			}
			logs = append(logs, "sms: "+msg)
		}
	}
	return logs
}
