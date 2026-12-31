
import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';

import {
    MessageCircle,
    X,
    Send,
    Bot,
    User,
    LoaderCircle,
    Trash2
} from 'lucide-react';

import api from '../services/api';
import './TravelChatbot.css';

function TravelChatbot() {
    const location = useLocation();

    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [tripContext, setTripContext] = useState({});
    const [tripLoading, setTripLoading] = useState(false);

    const messagesEndRef = useRef(null);

    // Detect whether the user is viewing a saved trip
    useEffect(() => {
        const match = location.pathname.match(/^\/trips\/([^/]+)$/);

        if (!match) {
            setTripContext({});
            setTripLoading(false);
            return;
        }

        const tripId = match[1];
        let cancelled = false;

        const fetchTripContext = async () => {
            try {
                setTripLoading(true);

                const [tripResponse, itineraryResponse] = await Promise.all([
                    api.get(`/trips/${tripId}`),
                    api.get(`/itinerary/${tripId}`)
                ]);

                if (cancelled) return;

                const trip = tripResponse.data.trip;
                const itinerary = itineraryResponse.data.itinerary || [];

                setTripContext({
                    destination: trip.destination || '',
                    startDate: trip.startDate || '',
                    endDate: trip.endDate || '',
                    travellers: trip.travellers || 1,
                    budget: trip.budget || 0,
                    baseLocation: trip.baseLocation?.name || '',
                    interests: itinerary.map(item => item.placeName),

                    itinerary: itinerary.map(item => ({
                        placeName: item.placeName,
                        dayNumber: item.dayNumber,
                        category: item.category,
                        notes: item.notes
                    }))
                });

            } catch (err) {
                console.error(
                    'Unable to load chatbot trip context:',
                    err.response?.data || err.message
                );

                if (!cancelled) {
                    setTripContext({});
                }
            } finally {
                if (!cancelled) {
                    setTripLoading(false);
                }
            }
        };

        fetchTripContext();

        return () => {
            cancelled = true;
        };

    }, [location.pathname]);

    // Scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth'
        });
    }, [messages, loading]);

    // Send message to Gemini
    const sendMessage = async (e) => {
        e.preventDefault();

        const text = message.trim();

        if (!text || loading) return;

        const previousMessages = messages;

        setMessages([
            ...previousMessages,
            {
                role: 'user',
                text
            }
        ]);

        setMessage('');
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/chat', {
                message: text,
                history: previousMessages.slice(-10),
                tripContext
            });

            setMessages(current => [
                ...current,
                {
                    role: 'model',
                    text: response.data.reply
                }
            ]);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to contact the travel assistant. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Clear conversation
    const clearChat = () => {
        setMessages([]);
        setError('');
    };

    return (
        <div className="travel-chatbot">

            {!open && (
                <button
                    className="chatbot-launcher"
                    onClick={() => setOpen(true)}
                    aria-label="Open travel assistant"
                >
                    <MessageCircle size={23} />
                    <span>Ask Explorica</span>
                </button>
            )}

            {open && (
                <div className="chatbot-window">

                    <div className="chatbot-header">

                        <div className="chatbot-header-info">

                            <div className="chatbot-avatar">
                                <Bot size={23} />
                            </div>

                            <div>
                                <h3>Explorica Assistant</h3>

                                <span>
                                    {tripContext.destination
                                        ? `Your travel companion`
                                        : 'Your personal travel companion'}
                                </span>
                            </div>

                        </div>

                        <div className="chatbot-header-actions">

                            <button
                                onClick={clearChat}
                                title="Clear conversation"
                            >
                                <Trash2 size={18} />
                            </button>

                            <button
                                onClick={() => setOpen(false)}
                                title="Close chat"
                            >
                                <X size={21} />
                            </button>

                        </div>

                    </div>

                    <div className="chatbot-messages">

                        {tripLoading && (
                            <div className="chatbot-context-status">
                                <LoaderCircle size={15} />
                                Loading your trip details...
                            </div>
                        )}

                        

                        {messages.length === 0 && (
                            <div className="chatbot-welcome">

                                <div className="chatbot-welcome-icon">
                                    <Bot size={32} />
                                </div>

                                <h3>
                                    {tripContext.destination
                                        ? `Let's plan your ${tripContext.destination} trip!`
                                        : 'Where would you like to explore?'}
                                </h3>

                                <p>
                                    {tripContext.destination
                                        ? 'I know your trip details. Ask me for suggestions based on your itinerary.'
                                        : 'Ask about destinations, attractions, travel tips and more.'}
                                </p>

                                {[
                                    'What places should I visit?',
                                    'Suggest local food and restaurants.',
                                    'How can I improve my itinerary?'
                                ].map(question => (
                                    <button
                                        key={question}
                                        onClick={() => setMessage(question)}
                                    >
                                        {question}
                                    </button>
                                ))}

                            </div>
                        )}

                        {messages.map((item, index) => (
                            <div
                                key={index}
                                className={`chatbot-message ${item.role}`}
                            >

                                <div className="chatbot-message-avatar">
                                    {item.role === 'model'
                                        ? <Bot size={18} />
                                        : <User size={18} />}
                                </div>

                                <div className="chatbot-message-text">

                                    {item.role === 'model' ? (
                                        <ReactMarkdown>
                                            {item.text}
                                        </ReactMarkdown>
                                    ) : (
                                        item.text
                                    )}

                                </div>

                            </div>
                        ))}

                        {loading && (
                            <div className="chatbot-typing">
                                <LoaderCircle size={18} />
                                Explorica is thinking...
                            </div>
                        )}

                        {error && (
                            <div className="chatbot-error">
                                {error}
                            </div>
                        )}

                        <div ref={messagesEndRef} />

                    </div>

                    <form
                        className="chatbot-input-area"
                        onSubmit={sendMessage}
                    >

                        <input
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            placeholder="Ask anything about your trip..."
                            disabled={loading || tripLoading}
                        />

                        <button
                            type="submit"
                            disabled={
                                !message.trim() ||
                                loading ||
                                tripLoading
                            }
                            aria-label="Send message"
                        >
                            <Send size={19} />
                        </button>

                    </form>

                    <div className="chatbot-footer">
                        AI-generated travel guidance. Verify important details.
                    </div>

                </div>
            )}

        </div>
    );
}

export default TravelChatbot;
