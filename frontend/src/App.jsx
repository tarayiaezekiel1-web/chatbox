
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!input.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: input
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/chat",
        { message: userMessage.content }
      );

      const assistantMessage = {
        role: "assistant",
        content: response.data.reply
      };

      setMessages((prev) => [...prev, assistantMessage]);

    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again."
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h2>Mini AI Chatbot</h2>
        <span>Prototype</span>
      </header>

      <main className="chat-container">

        {messages.length === 0 && (
          <div className="welcome">
            <h1>Hello there! 👋</h1>
            <p>What would you like to talk about today?</p>
          </div>
        )}

        <div className="messages">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`message ${msg.role}`}
            >
              <div className="message-content">
                <strong>
                  {msg.role === "user" ? "You" : "Assistant"}
                </strong>
                <p>{msg.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <div className="message-content">
                <strong>Assistant</strong>
                <p>Typing...</p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

      </main>

      <form className="input-area" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

export default App;
