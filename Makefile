
.PHONY: help 

help:
	@echo "Available commands"
	@echo "  start - Start the server"
	@echo "  stop - Stop the server"
	@echo "  restart - Restart the server"
	@echo "  logs - View logs"
	@echo "  test - Run tests"
	@echo "  lint - Run linter"
	@echo "  format - Format code"
	@echo "  help - Show this help message"
	@echo "  build - Build the server"


start:
	@echo Starting server...
	yarn dev