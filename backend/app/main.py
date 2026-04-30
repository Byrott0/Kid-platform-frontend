from app.services.chat_service import ChatService

def main():
    chat = ChatService()

    chat.set_system_prompt(
        "Je bent een AI chatbot die helpt met subsidies in Den Haag."
    )

    while True:
        user_input = input("You: ")

        if user_input.lower() == "exit":
            break

        response = chat.ask(user_input)
        print("Subbi-AI:", response)


if __name__ == "__main__":
    main()