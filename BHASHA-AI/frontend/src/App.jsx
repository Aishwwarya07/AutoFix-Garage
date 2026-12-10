import { useState, useEffect, useRef } from "react";
import "./App.css";
import { sendMessage } from "./services/api";

function App() {
  const [language, setLanguage] = useState("english");
  const [message, setMessage] = useState("");
 const [chatData, setChatData] = useState(() => {
  const savedConversations = localStorage.getItem("bhasha_conversations");

  if (savedConversations) {
    try {
      return JSON.parse(savedConversations);
    } catch {
      console.error("Unable to load saved conversations.");
    }
  }

  const savedMessages = localStorage.getItem("bhasha_chat_history");
  const oldMessages = savedMessages ? JSON.parse(savedMessages) : [];

  const firstChat = {
    id: `chat-${Date.now()}`,
    title: "My First Chat",
    messages: oldMessages,
  };

  return {
    conversations: [firstChat],
    activeChatId: firstChat.id,
  };
});

const activeChat = chatData.conversations.find(
  (chat) => chat.id === chatData.activeChatId
);

const messages = activeChat?.messages || [];

 function setMessages(updater) {
  setChatData((previous) => ({
    ...previous,
    conversations: previous.conversations.map((chat) => {
      if (chat.id !== previous.activeChatId) {
        return chat;
      }

      const updatedMessages =
        typeof updater === "function"
          ? updater(chat.messages)
          : updater;

      const firstUserMessage = updatedMessages.find(
        (item) => item.role === "user"
      );

      const title =
        firstUserMessage &&
        ["New Chat", "My First Chat"].includes(chat.title)
          ? firstUserMessage.text.slice(0, 50)
          : chat.title;

      return {
        ...chat,
        messages: updatedMessages,
        title,
      };
    }),
  }));
}

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState({});
  const bottomRef = useRef(null);
 useEffect(() => {
  localStorage.setItem(
    "bhasha_conversations",
    JSON.stringify(chatData)
  );
}, [chatData]);

useEffect(() => {
  bottomRef.current?.scrollIntoView({
    behavior: "smooth",
  });
}, [messages, loading]);

  const welcomeMessages = {
    english: "Hello! I'm BHASHA AI. How can I help you today?",
    hindi: "नमस्ते! मैं भाषा AI हूँ। आज मैं आपकी कैसे मदद कर सकता हूँ?",
    telugu: "నమస్కారం! నేను భాష AI. ఈరోజు మీకు ఎలా సహాయపడగలను?",
  };

  async function handleSend() {
    const text = message.trim();

    if (!text || loading) return;

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        text,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    setMessage("");
    setLoading(true);
    setError("");

    try {
     const result = await sendMessage(text, language);

// Keep the typing indicator visible briefly
await new Promise((resolve) => setTimeout(resolve, 1000));

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: result.reply,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

function clearChat() {
  setMessages([]);
  setError("");
}

function openChat(chatId) {
  setChatData((previous) => ({
    ...previous,
    activeChatId: chatId,
  }));

  setMessage("");
  setError("");
  setFeedback({});
}

function deleteChat(chatId) {
  setChatData((previous) => {
    const remainingChats = previous.conversations.filter(
      (chat) => chat.id !== chatId
    );

    if (remainingChats.length === 0) {
      const newChat = {
        id: `chat-${Date.now()}`,
        title: "New Chat",
        messages: [],
      };

      return {
        ...previous,
        conversations: [newChat],
        activeChatId: newChat.id,
      };
    }

    return {
      ...previous,
      conversations: remainingChats,
      activeChatId:
        previous.activeChatId === chatId
          ? remainingChats[0].id
          : previous.activeChatId,
    };
  });

  setMessage("");
  setError("");
  setFeedback({});
}
function startNewChat() {
  const newConversation = {
    id: `chat-${Date.now()}`,
    title: "New Chat",
    messages: [],
  };

  setChatData((previous) => ({
    ...previous,
    conversations: [
      newConversation,
      ...previous.conversations,
    ],
    activeChatId: newConversation.id,
  }));

  setMessage("");
  setError("");
  setFeedback({});
}

 

  return (
    <div className="app-container">
     <header className="app-header">
  <h1>BHASHA AI</h1>
  <p>Your multilingual AI assistant</p>

 
</header>
      <main className="chat-container">
        <section className="language-section">
<section className="history-section">
  <h2>Chat History</h2>
<button onClick={startNewChat}>
  + New Chat
</button>
  {chatData.conversations.length === 0 && (
    <p>No previous chats yet.</p>
  )}

  <div className="history-list">
   {chatData.conversations.map((chat) => (
  <div className="history-item" key={chat.id}>
    <button
      className={
        chatData.activeChatId === chat.id ? "active-chat" : ""
      }
      onClick={() => openChat(chat.id)}
    >
      {chat.title}
    </button>

    <button
      className="delete-chat-button"
      onClick={() => {
        if (window.confirm("Delete this conversation?")) {
          deleteChat(chat.id);
        }
      }}
    >
      Delete
    </button>
  </div>
))}
  </div>
</section>
          <div className="language-buttons">
            {["english", "hindi", "telugu"].map((lang) => (
              <button
                key={lang}
                className={language === lang ? "active" : ""}
                onClick={() => setLanguage(lang)}
              >
                {lang.charAt(0).toUpperCase() + lang.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <section className="chat-box">
          {messages.length === 0 && (
            <div className="welcome-message">
              <h2>Welcome to BHASHA AI!</h2>
              <p>{welcomeMessages[language]}</p>
            </div>
          )}

{messages.map((item, index) => (
  <div
    key={index}
    className={`message ${item.role}`}
  >
    <p>{item.text}</p>

    <small className="message-time">
      {item.time}
    </small>

    {item.role === "assistant" && (
      <div className="message-actions">
        <button onClick={() => copyMessage(item.text)}>
          Copy
        </button>

        <button
          className={feedback[index] === "helpful" ? "selected" : ""}
          onClick={() =>
            setFeedback((previous) => ({
              ...previous,
              [index]: "helpful",
            }))
          }
        >
          👍 Helpful
        </button>

        <button
          className={feedback[index] === "not-helpful" ? "selected" : ""}
          onClick={() =>
            setFeedback((previous) => ({
              ...previous,
              [index]: "not-helpful",
            }))
          }
        >
          👎 Not Helpful
        </button>
      </div>
    )}
  </div>
))}         
{loading && (
  <div className="typing-indicator">
    <span className="typing-dot"></span>
    <span className="typing-dot"></span>
    <span className="typing-dot"></span>
    <span className="typing-text">BHASHA AI is typing...</span>
  </div>
)}

{error && <p className="error-message">{error}</p>}

<div ref={bottomRef}></div>
</section>

        <section className="input-section">
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleSend();
            }}
            placeholder="Type your message..."
            disabled={loading}
          />

          <button onClick={handleSend} disabled={loading}>
            {loading ? "Sending..." : "Send"}
          </button>
        </section>

        <button className="clear-button" onClick={clearChat}>
          Clear Chat
        </button>
      </main>
    </div>
    );
  }
export default App;