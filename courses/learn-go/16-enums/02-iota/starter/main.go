package main

type LogLevel int

const (
	LevelDebug LogLevel = 0
	LevelInfo  LogLevel = 0
	LevelWarn  LogLevel = 0
	LevelError LogLevel = 0
)

func shouldLog(msgLevel, minLevel LogLevel) bool {
	// TODO: return true when msgLevel is at least minLevel
	return false
}
