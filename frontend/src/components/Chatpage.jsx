import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import '../Chatbot.css'
import subbiLogo from '../assets/subbi_ai_logo.png'
import { ThemeToggle } from '../theme.jsx'
import {
  API_BASE_URL,
  ApiError,
  chooseChatOption,
  getChatStartMessage,
  sendChatMessage,
} from '../lib/api.js'

// const starterPrompts = [
//   'Welke subsidies zijn er voor jongerenprojecten?',
//   'Help mij een aanvraag voorbereiden',
//   'Welke documenten heb ik nodig?',
// ]

const STORAGE_KEY = 'subbi_conversations'
const ACTIVE_CHAT_KEY = 'subbi_active_chat'
const HISTORY_MESSAGE_LIMIT = 8
const CHAT_INPUT_MIN_HEIGHT = 36
const START_MENU_MESSAGE = 'Hi, Ik ben Subbi de chatbot! Ik zal je graag van dienst zijn met vragen over subsidies hier in Den Haag! Waarmee kan ik je helpen?'
const START_MENU_OPTIONS = [
  { id: 'subsidies_den_haag', label: 'Welke subsidies zijn er in Den Haag?' },
  { id: 'subsidielimiet_stadsdeel', label: 'Wat is de subsidielimiet per stadsdeel?' },
  { id: 'subsidie_aanvragen', label: 'Ik wil een subsidie aanvragen' },
  { id: 'aanmerking_checken', label: 'Kom ik in aanmerking voor subsidie?' },
  { id: 'documenten_nodig', label: 'Welke documenten heb ik nodig?' },
]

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
  const textContent = typeof content === 'string' ? content : String(content ?? '')
  const markdownLinkPattern = /\[([^\]]+)\]\(([^)]+)\)/g
  const urlPattern = /(https?:\/\/[^\s)]+|\/api\/[^\s)]+)/g

  function normalizeHref(href) {
    return href.startsWith('/api/') ? `${API_BASE_URL}${href}` : href
  }

  function renderPlainTextWithLinks(text, keyPrefix) {
    return text.split(urlPattern).map((part, index) => {
      if (!part.startsWith('http://') && !part.startsWith('https://') && !part.startsWith('/api/')) {
        return part
      }

      const href = normalizeHref(part)

      return (
        <a href={href} key={`${keyPrefix}-${href}-${index}`} target="_blank" rel="noreferrer">
          {part}
        </a>
      )
    })
  }

  const renderedParts = []
  let lastIndex = 0
  let match

  while ((match = markdownLinkPattern.exec(textContent)) !== null) {
    const [fullMatch, label, href] = match

    if (match.index > lastIndex) {
      renderedParts.push(
        ...renderPlainTextWithLinks(textContent.slice(lastIndex, match.index), `text-${lastIndex}`),
      )
    }

    renderedParts.push(
      <a href={normalizeHref(href)} key={`${href}-${match.index}`} target="_blank" rel="noreferrer">
        {label}
      </a>,
    )
    lastIndex = match.index + fullMatch.length
  }

  if (lastIndex < textContent.length) {
    renderedParts.push(
      ...renderPlainTextWithLinks(textContent.slice(lastIndex), `text-${lastIndex}`),
    )
  }

  return renderedParts
}

function getApiText(data, key, fallbackMessage) {
  const value = data?.[key]

  if (typeof value === 'string' && value.trim()) {
    return value.trim()
  }

  return fallbackMessage
}

function getChatErrorMessage(error, fallbackMessage) {
  if (error instanceof ApiError) {
    if (error.status >= 500) {
      return 'Subbi kon het antwoord niet maken. Controleer of Ollama draait en het ingestelde model beschikbaar is.'
    }

    if (error.status === 404) {
      return 'De chat-API is niet gevonden. Controleer de frontend API-URL en of de backend draait.'
    }

    if (error.message) {
      return error.message
    }
  }

  if (error instanceof TypeError) {
    return 'De backend is niet bereikbaar. Controleer of deze draait op de ingestelde API-URL.'
  }

  return fallbackMessage
}

function createAssistantMessage(content, options = []) {
  return {
    id: crypto.randomUUID(),
    role: 'assistant',
    content,
    options,
  }
}

function createChatHistory(messages) {
  return messages
    .filter((message) => ['user', 'assistant'].includes(message.role) && message.content)
    .slice(-HISTORY_MESSAGE_LIMIT)
    .map((message) => ({
      role: message.role,
      content: message.content,
    }))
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
  const chatInputRef = useRef(null)
  const [activeConversationId, setActiveConversationId] = useState(() => {
    const savedActiveChat = localStorage.getItem(ACTIVE_CHAT_KEY)
    const savedConversationExists = conversations.some(
      (conversation) => conversation.id === savedActiveChat,
    )

    return savedConversationExists ? savedActiveChat : conversations[0].id
  })
  const [input, setInput] = useState('')
  const [sendingConversationIds, setSendingConversationIds] = useState([])

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  ) ?? conversations[0]
  const messages = activeConversation?.messages ?? []
  const error = activeConversation?.error ?? ''
  const isSending = sendingConversationIds.includes(activeConversationId)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
  }, [conversations])

  useEffect(() => {
    localStorage.setItem(ACTIVE_CHAT_KEY, activeConversationId)
  }, [activeConversationId])

  useEffect(() => {
    const textarea = chatInputRef.current

    if (!textarea) {
      return
    }

    textarea.style.height = `${CHAT_INPUT_MIN_HEIGHT}px`

    if (input) {
      textarea.style.height = `${Math.max(CHAT_INPUT_MIN_HEIGHT, textarea.scrollHeight)}px`
    }
  }, [input])

  function updateConversation(conversationId, update) {
    setConversations((currentConversations) => currentConversations.map((conversation) => {
      if (conversation.id !== conversationId) {
        return conversation
      }

      return update(conversation)
    }))
  }

  function setConversationSending(conversationId, sending) {
    setSendingConversationIds((currentIds) => {
      if (sending) {
        return currentIds.includes(conversationId)
          ? currentIds
          : [...currentIds, conversationId]
      }

      return currentIds.filter((id) => id !== conversationId)
    })
  }

  function startFreeChat() {
    if (!activeConversation || activeConversation.messages.length > 0) {
      return
    }

    updateConversation(activeConversation.id, (conversation) => ({
      ...conversation,
      title: 'Vrij chatten',
      flowStarted: true,
      error: '',
      messages: [
        {
          id: crypto.randomUUID(),
          role: 'user',
          content: 'Begin met chatten',
          options: [],
        },
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'Je kunt nu vrij met Subbi chatten. Vertel kort waar je subsidie voor zoekt, dan denk ik met je mee.',
          options: [],
        },
      ],
    }))
  }

  function startInteractiveMenu() {
    if (!activeConversation || activeConversation.messages.length > 0) {
      return
    }

    updateConversation(activeConversation.id, (conversation) => ({
      ...conversation,
      title: 'Interactief keuzemenu',
      messages: [
        {
          id: crypto.randomUUID(),
          role: 'user',
          content: 'Interactief keuzemenu',
          options: [],
        },
      ],
    }))
    startChatFlow(activeConversation.id)
  }

  async function sendMessage(messageText = input) {
    const trimmedMessage = messageText.trim()

    if (!trimmedMessage || isSending) {
      return
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedMessage,
    }

    const conversationId = activeConversationId
    const conversation = conversations.find(
      (currentConversation) => currentConversation.id === conversationId,
    )
    const chatHistory = createChatHistory(conversation?.messages ?? [])

    setConversations((currentConversations) => currentConversations.map((conversation) => {
      if (conversation.id !== conversationId) {
        return conversation
      }

      return {
        ...conversation,
        title: conversation.messages.length === 0 ? createTitle(trimmedMessage) : conversation.title,
        messages: [
          ...conversation.messages,
          userMessage,
        ],
        error: '',
      }
    }))
    setInput('')
    setConversationSending(conversationId, true)

    try {
      const data = await sendChatMessage(trimmedMessage, chatHistory)
      const assistantResponse = getApiText(
        data,
        'response',
        'Subbi kreeg geen leesbaar antwoord terug. Probeer je vraag opnieuw of stel hem iets korter.',
      )

      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages,
          createAssistantMessage(assistantResponse),
        ],
      }))
    } catch (requestError) {
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages,
          createAssistantMessage(getChatErrorMessage(
            requestError,
            'Subbi kon nu geen antwoord ophalen. Probeer het opnieuw.',
          )),
        ],
      }))
    } finally {
      setConversationSending(conversationId, false)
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
    const fallbackStartMessage = createAssistantMessage(START_MENU_MESSAGE, START_MENU_OPTIONS)

    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      flowStarted: true,
      error: '',
      messages: [
        ...conversation.messages,
        fallbackStartMessage,
      ],
    }))
    setConversationSending(conversationId, true)

    try {
      const data = await getChatStartMessage()
      const startMessage = getApiText(
        data,
        'message',
        'Subbi kon geen startbericht ophalen. Probeer opnieuw of begin met vrij chatten.',
      )

      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages.filter((message) => message.id !== fallbackStartMessage.id),
          createAssistantMessage(
            startMessage,
            Array.isArray(data.options) ? data.options : [],
          ),
        ],
      }))
    } catch (requestError) {
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        error: getChatErrorMessage(
          requestError,
          'Subbi kon het startgesprek niet ophalen. Je kunt het keuzemenu hieronder wel gebruiken.',
        ),
      }))
    } finally {
      setConversationSending(conversationId, false)
    }
  }

  async function handleOptionClick(option) {
    if (isSending) {
      return
    }

    if (!option?.id || !option?.label) {
      updateConversation(activeConversationId, (conversation) => ({
        ...conversation,
        error: 'Deze keuze kon niet worden verwerkt. Probeer een andere keuze of start een nieuwe chat.',
      }))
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
    setConversationSending(conversationId, true)

    try {
      const data = await chooseChatOption(option.id)
      const assistantMessage = getApiText(
        data,
        'message',
        'Subbi kreeg geen leesbaar antwoord op deze keuze. Probeer een andere keuze of stel je vraag vrij in de chat.',
      )

      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages,
          createAssistantMessage(
            assistantMessage,
            Array.isArray(data.options) ? data.options : [],
          ),
        ],
      }))
    } catch (requestError) {
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [
          ...conversation.messages,
          createAssistantMessage(getChatErrorMessage(
            requestError,
            'Subbi kon deze keuze nu niet verwerken. Probeer het opnieuw.',
          )),
        ],
      }))
    } finally {
      setConversationSending(conversationId, false)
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
    setConversationSending(conversationId, false)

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
              Subbi <span aria-hidden="true">Version: 0.1.0</span>
            </button> */}
            <ThemeToggle className="chatThemeToggle" />
          </div>

          <div className={`chatCanvas ${messages.length === 0 ? 'isEmpty' : ''}`}>
            {messages.length === 0 ? (
              <div className="emptyState">
                <h2 className="emptyStateTitle">Hoe wil je starten?</h2>
                <div className="messageOptions">
                  <button
                    className="messageOption"
                    type="button"
                    disabled={isSending}
                    onClick={startInteractiveMenu}
                  >
                    Interactief keuzemenu
                  </button>
                  <button
                    className="messageOption"
                    type="button"
                    disabled={isSending}
                    onClick={startFreeChat}
                  >
                    Begin met chatten
                  </button>
                </div>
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
                        'U'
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
                              disabled={isSending}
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
                ref={chatInputRef}
                id="chatInput"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Stel een vraag over subsidies..."
                rows="1"
              />
              <button className="sendButton" type="submit" aria-label="Verstuur bericht" disabled={isSending}>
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
