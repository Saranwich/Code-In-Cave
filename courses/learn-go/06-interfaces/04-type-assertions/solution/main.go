package main

type expense interface {
	cost() float64
}

type email struct {
	isSubscribed bool
	body         string
	toAddress    string
}

func (e email) cost() float64 {
	if !e.isSubscribed {
		return float64(len(e.body)) * 0.05
	}
	return float64(len(e.body)) * 0.01
}

type sms struct {
	isSubscribed  bool
	body          string
	toPhoneNumber string
}

func (s sms) cost() float64 {
	if !s.isSubscribed {
		return float64(len(s.body)) * 0.1
	}
	return float64(len(s.body)) * 0.03
}

type invalid struct{}

func (i invalid) cost() float64 {
	return 0.0
}

func getExpenseReport(e expense) (string, float64) {
	if em, ok := e.(email); ok {
		return em.toAddress, em.cost()
	}
	if s, ok := e.(sms); ok {
		return s.toPhoneNumber, s.cost()
	}
	return "", 0.0
}
