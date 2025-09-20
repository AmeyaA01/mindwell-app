// src/App.jsx

import { useState } from 'react';

function App() {
    const [message, setMessage] = useState('');
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!message) return;

        setLoading(true);

        // Add user message to history
        const userMessage = { role: 'user', parts: [{ text: message }] };
        const newHistory = [...history, userMessage];
        setHistory(newHistory);
        setMessage(''); // Clear input field

        try {
            // Send the message to the backend
            const apiUrl = `${import.meta.env.VITE_API_URL}/chat`;
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    history: newHistory.slice(0, -1), // Send history without the current user message
                    message: message,
                }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();

            // Add AI response to history
            const aiMessage = { role: 'model', parts: [{ text: data.message }] };
            setHistory([...newHistory, aiMessage]);

        } catch (error) {
            console.error('Error:', error);
            // Optionally, add an error message to the chat history
            const errorMessage = { role: 'model', parts: [{ text: 'Sorry, I am having trouble connecting. Please try again later.' }] };
            setHistory([...newHistory, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app">
            <header className="header">
                <h1>MindWell Companion 🧠✨</h1>
                <p>Your safe space to talk</p>
            </header>
            <div className="chat-window">
                {history.map((msg, index) => (
                    <div key={index} className={`message ${msg.role}`}>
                        <p>{msg.parts[0].text}</p>
                    </div>
                ))}
                {loading && <div className="message model loading"><p>...</p></div>}
            </div>
            <form className="chat-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message here..."
                />
                <button type="submit">Send</button>
            </form>
        </div>
    );
}

export default App;