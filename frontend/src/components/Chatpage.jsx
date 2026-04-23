import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../Chatbot.css'
import subbiLogo from '../assets/ooievaarbot.png'

const starterPrompts = [
  'Welke subsidies zijn er voor jongerenprojecten?',
  'Help mij een aanvraag voorbereiden',
  'Welke documenten heb ik nodig?',
]

export default function ChatPage() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')

  function sendMessage(messageText = input) {
    const trimmedMessage = messageText.trim()

    if (!trimmedMessage) {
      return
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: crypto.randomUUID(),
        role: 'user',
        content: trimmedMessage,
      },
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        content:
          'Ik heb je vraag ontvangen. Zodra de backend is gekoppeld, geef ik hier een inhoudelijk antwoord.',
      },
    ])
    setInput('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage()
  }

  return (
      <main className="chatPage">
        <aside className="chatSidebar" aria-label="Chatgeschiedenis">
          <div className="sidebarHeader">
            <img className="sidebarLogo" aria-hidden="true" src={subbiLogo} alt="Subbi logo" />
            <button className="newChatButton" type="button">
              <span aria-hidden="true">+</span>
              Nieuwe chat
            </button>
          </div>

          <nav className="chatHistory" aria-label="Recente gesprekken">
            <Link className="appNavButton" to="/">
              Home
            </Link>
            <Link className="appNavButton" to="/stadsdelen">
              Stadsdelen
            </Link>
            <a className="historyItem active" href="#chat">
              Subsidieadvies
            </a>
            <a className="historyItem" href="#chat">
              Jongereninitiatief
            </a>
            <a className="historyItem" href="#chat">
              Documentencheck
            </a>
          </nav>
        </aside>

        <section className="chatShell" id="chat" aria-label="Chat met Subbi">
          <div className="chatTopbar">
            <button className="modelSelect" type="button">
              Subbi <span aria-hidden="true">⌄</span>
            </button>
            <span className="modelBadge">Ollama ready</span>
          </div>

          <div className={`chatCanvas ${messages.length === 0 ? 'isEmpty' : ''}`}>
            {messages.length === 0 ? (
              <div className="emptyState">
                <h1>Waarmee kan ik helpen?</h1>
              </div>
            ) : (
              <div className="messageList" aria-live="polite">
                {messages.map((message) => (
                  <article
                    className={`messageRow ${message.role === 'user' ? 'userMessage' : 'assistantMessage'}`}
                    key={message.id}
                  >
                    <div className="messageAvatar" aria-hidden="true">
                      {message.role === 'user' ? 'J' : 'S'}
                    </div>
                    <div className="messageBubble">
                      <p>{message.content}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="composerDock">
            <form className="chatComposer" onSubmit={handleSubmit}>
              <label className="srOnly" htmlFor="chatInput">
                Bericht aan Subbi
              </label>
              <button className="attachButton" type="button" aria-label="Bijlage toevoegen">
                +
              </button>
              <textarea
                id="chatInput"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Stel een vraag over subsidies..."
                rows="1"
              />
              <button className="sendButton" type="submit" aria-label="Verstuur bericht">
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M12 5l7 7-1.4 1.4-4.6-4.6V20h-2V8.8l-4.6 4.6L5 12l7-7z" />
                </svg>
              </button>
            </form>

            <div className="promptGrid" aria-label="Voorbeeldvragen">
              {starterPrompts.map((prompt) => (
                <button
                  className="promptChip"
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
  )
}
