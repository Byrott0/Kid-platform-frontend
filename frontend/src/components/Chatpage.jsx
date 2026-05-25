import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../Chatbot.css'
import subbiLogo from '../assets/ooievaarbot.png'
import { chooseChatOption, getChatStartMessage, test_sendChatMessage } from '../lib/api.js'

// const starterPrompts = [
//   'Welke subsidies zijn er voor jongerenprojecten?',
//   'Help mij een aanvraag voorbereiden',
//   'Welke documenten heb ik nodig?',
// ]

const STORAGE_KEY = 'subbi_conversations'
const ACTIVE_CHAT_KEY = 'subbi_active_chat'

function createConversation(id = crypto.randomUUID()) {
  return {
    id,
    title: 'Nieuw gesprek',
    messages: [],
    error: '',
    flowStarted: false,
  }
}

function createTitle(message) {
  return message.length > 32 ? `${message.slice(0, 32)}...` : message
}

function renderMessageContent(content) {
  const urlPattern = /(https?:\/\/[^\s]+)/g

  return content.split(urlPattern).map((part, index) => {
    if (!part.startsWith('http://') && !part.startsWith('https://')) {
      return part
    }

    return (
      <a href={part} key={`${part}-${index}`} target="_blank" rel="noreferrer">
        {part}
      </a>
    )
  })
}

function loadConversations() {
  try {
    const savedConversations = localStorage.getItem(STORAGE_KEY)

    if (savedConversations) {
      const parsedConversations = JSON.parse(savedConversations)

      if (Array.isArray(parsedConversations) && parsedConversations.length > 0) {
        return parsedConversations.map((conversation) => ({
          ...conversation,
          messages: (conversation.messages || []).map((message) => ({
            ...message,
            options: message.options || [],
          })),
          error: conversation.error || '',
          flowStarted: conversation.flowStarted || false,
        }))
      }
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }

  return [createConversation()]
}

export default function ChatPage() {
  const [conversations, setConversations] = useState(loadConversations)
  const [activeConversationId, setActiveConversationId] = useState(() => {
    const savedActiveChat = localStorage.getItem(ACTIVE_CHAT_KEY)
    const savedConversationExists = conversations.some(
      (conversation) => conversation.id === savedActiveChat,
    )

    return savedConversationExists ? savedActiveChat : conversations[0].id
  })
  const [input, setInput] = useState('')
  const [sendingConversationId, setSendingConversationId] = useState('')

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  ) ?? conversations[0]
  const messages = activeConversation?.messages ?? []
  const error = activeConversation?.error ?? ''
  const isSending = sendingConversationId === activeConversationId

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
  }, [conversations])

  useEffect(() => {
    localStorage.setItem(ACTIVE_CHAT_KEY, activeConversationId)
  }, [activeConversationId])

  useEffect(() => {
    if (!activeConversation || activeConversation.flowStarted || activeConversation.messages.length > 0) {
      return
    }

    startChatFlow(activeConversation.id)
  }, [activeConversation])

  function updateConversation(conversationId, update) {
    setConversations((currentConversations) => currentConversations.map((conversation) => {
      if (conversation.id !== conversationId) {
        return conversation
      }

      return update(conversation)
    }))
  }

  async function sendMessage(messageText = input) {
    const trimmedMessage = messageText.trim()

    if (!trimmedMessage || sendingConversationId) {
      return
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedMessage,
    }

    const conversationId = activeConversationId

    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      title: conversation.messages.length === 0 ? createTitle(trimmedMessage) : conversation.title,
      messages: [
        ...conversation.messages,
        userMessage,
      ],
      error: '',
    }))
    setInput('')
    setSendingConversationId(conversationId)

    try {
      const data = await test_sendChatMessage(trimmedMessage)

      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: data.response,
            options: [],
          },
        ],
      }))
    } catch {
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        error: 'Subbi kon nu geen antwoord ophalen. Controleer of de backend en Ollama draaien.',
      }))
    } finally {
      setSendingConversationId('')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage()
  }

  function handleInputKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  async function startChatFlow(conversationId) {
    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      flowStarted: true,
      error: '',
    }))

    try {
      const data = await getChatStartMessage()

      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: data.message,
            options: data.options || [],
          },
        ],
      }))
    } catch {
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        error: 'Subbi kon het startgesprek niet ophalen. Controleer of de backend draait.',
      }))
    }
  }

  async function handleOptionClick(option) {
    if (sendingConversationId) {
      return
    }

    const conversationId = activeConversationId

    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      title: conversation.title === 'Nieuw gesprek' ? createTitle(option.label) : conversation.title,
      messages: [
        ...conversation.messages,
        {
          id: crypto.randomUUID(),
          role: 'user',
          content: option.label,
          options: [],
        },
      ],
      error: '',
    }))
    setSendingConversationId(conversationId)

    try {
      const data = await chooseChatOption(option.id)

      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: data.message,
            options: data.options || [],
          },
        ],
      }))
    } catch {
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        error: 'Subbi kon deze keuze nu niet verwerken. Controleer of de backend draait.',
      }))
    } finally {
      setSendingConversationId('')
    }
  }

  function startNewChat() {
    if (messages.length === 0 && !error) {
      setInput('')
      return
    }

    const newConversation = createConversation()

    setConversations((currentConversations) => [
      newConversation,
      ...currentConversations,
    ])
    setActiveConversationId(newConversation.id)
    setInput('')
  }

  function selectConversation(conversationId) {
    setActiveConversationId(conversationId)
    setInput('')
  }

  function deleteConversation(conversationId) {
    if (conversationId === sendingConversationId) {
      setSendingConversationId('')
    }

    setConversations((currentConversations) => {
      const remainingConversations = currentConversations.filter(
        (conversation) => conversation.id !== conversationId,
      )

      if (remainingConversations.length === 0) {
        const newConversation = createConversation()
        setActiveConversationId(newConversation.id)
        setInput('')
        return [newConversation]
      }

      if (conversationId === activeConversationId) {
        setActiveConversationId(remainingConversations[0].id)
        setInput('')
      }

      return remainingConversations
    })
  }

  return (
      <main className="chatPage">
        <aside className="chatSidebar" aria-label="Chatgeschiedenis">
          <div className="sidebarHeader">
            <img className="sidebarLogo" aria-hidden="true" src={subbiLogo} alt="Subbi logo" />
            
            <button className="newChatButton" type="button" onClick={startNewChat}>
              <span aria-hidden="true">+</span>
              Nieuwe chat
            </button>
          </div>

          <nav className="chatHistory" aria-label="Recente gesprekken">
            <Link className="appNavButton" to="/">
              Terug naar Home
            </Link>
            <Link className="appNavButton" to="/stadsdelen">
              Naar Stadsdelen
            </Link>
            {conversations.map((conversation) => (
              <div
                className={`historyRow ${conversation.id === activeConversationId ? 'active' : ''}`}
                key={conversation.id}
              >
                <button
                  className="historyItem"
                  type="button"
                  onClick={() => selectConversation(conversation.id)}
                >
                  {conversation.title}
                </button>
                <button
                  className="deleteHistoryButton"
                  type="button"
                  aria-label={`Verwijder gesprek ${conversation.title}`}
                  title="Gesprek verwijderen"
                  onClick={() => deleteConversation(conversation.id)}
                >
                  x
                </button>
              </div>
            ))}
          </nav>
        </aside>

        <section className="chatShell" id="chat" aria-label="Chat met Subbi">
          <div className="chatTopbar">
            {/* <button className="modelSelect" type="button">
              Subbi <span aria-hidden="true">⌄</span>
            </button> */}
            <span className="modelBadge">Llama 3:2</span>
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
                      {message.role === 'user' ? (
                        'J'
                      ) : (
                        <img src={subbiLogo} alt="" />
                      )}
                    </div>
                    <div className="messageBubble">
                      
                      <p>{renderMessageContent(message.content)}</p>
                      {message.options?.length > 0 ? (
                        <div className="messageOptions">
                          {message.options.map((option) => (
                            <button
                              className="messageOption"
                              key={option.id}
                              type="button"
                              onClick={() => handleOptionClick(option)}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </article>
                ))}
                {isSending ? (
                  <article className="messageRow assistantMessage">
                    <div className="messageAvatar" aria-hidden="true">
                      <img src={subbiLogo} alt="" />
                    </div>
                    <div className="messageBubble">
                      <p>Subbi denkt na...</p>
                    </div>
                  </article>
                ) : null}
                {error ? (
                  <article className="messageRow assistantMessage">
                    <div className="messageAvatar" aria-hidden="true">
                      <img src={subbiLogo} alt="" />
                    </div>
                    <div className="messageBubble">
                      <p>{error}</p>
                    </div>
                  </article>
                ) : null}
              </div>
            )}
          </div>

          <div className="composerDock">
            <form className="chatComposer" onSubmit={handleSubmit}>
              <label className="srOnly" htmlFor="chatInput">
                Bericht aan Subbi
              </label>
              {/* later gebruik voor bestanden toevoegen, nu niet nodig*/}
              <button className="attachButton" type="button" aria-label="Bijlage toevoegen">
                {/* + */}
              </button>
              <textarea
                id="chatInput"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Stel een vraag over subsidies..."
                rows="1"
              />
              <button className="sendButton" type="submit" aria-label="Verstuur bericht">
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M12 5l7 7-1.4 1.4-4.6-4.6V20h-2V8.8l-4.6 4.6L5 12l7-7z" />
                </svg>
              </button>
            </form>
          </div>
        </section>
      </main>
  )
}
