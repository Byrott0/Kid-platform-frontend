from app.services.chat_service import ChatService

def main():
    chat_service = ChatService()

    print("Subbi-AI gestart. Typ 'exit' om te stoppen.")

    while True:
        user_input = input("Gebruiker: ")

        if user_input.lower() == "exit":
            print("Subbi-AI afgesloten.")
            break

        response = chat_service.send_message(user_input)
        print("Subbi-AI:", response)


if __name__ == "__main__":
    main()
