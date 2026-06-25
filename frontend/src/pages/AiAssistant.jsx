import { useState, useRef, useEffect } from 'react';
import api from '../utils/api';
import { Send, Sparkles, User as UserIcon, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './AiAssistant.css';

const AiAssistant = () => {
  const [messages, setMessages] = useState([
    { role: 'model', text: 'Hello! I am your SalonVerse Beauty Assistant. How can I help you today? You can ask me about hairstyle trends, skincare tips, or find the best salon for your needs.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  
  const chatMessagesRef = useRef(null);

  const scrollToBottom = () => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', { 
        message: userMsg.text,
        history: messages
      });
      
      setMessages(prev => [...prev, { role: 'model', text: res.data.data }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I am having trouble connecting right now. Please try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="page-container container py-md">
      <div className="chat-container card">
        
        <div className="chat-header d-flex align-center gap-sm">
          <div className="chat-avatar bg-primary text-surface d-flex align-center justify-center">
            <Sparkles size={24} />
          </div>
          <div>
            <h2 className="mb-0 text-primary">Beauty Assistant</h2>
            <p className="text-muted text-sm mb-0">Powered by Gemini AI</p>
          </div>
        </div>

        <div className="chat-messages" ref={chatMessagesRef}>
          {messages.map((msg, idx) => (
            <div key={idx} className={`message-wrapper ${msg.role}`}>
              {msg.role === 'model' && (
                <div className="message-avatar model-avatar d-flex align-center justify-center">
                  <Sparkles size={16} />
                </div>
              )}
              <div className="message-bubble">
                <ReactMarkdown>{msg.text}</ReactMarkdown>
                {msg.role === 'model' && (
                  <button 
                    className="copy-btn" 
                    onClick={() => copyToClipboard(msg.text, idx)}
                    title="Copy response"
                  >
                    {copiedIndex === idx ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="message-avatar user-avatar d-flex align-center justify-center">
                  <UserIcon size={16} />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="message-wrapper model">
              <div className="message-avatar model-avatar d-flex align-center justify-center">
                <Sparkles size={16} />
              </div>
              <div className="message-bubble typing">
                <span className="dot"></span><span className="dot"></span><span className="dot"></span>
              </div>
            </div>
          )}
        </div>

        <form className="chat-input-area d-flex gap-sm" onSubmit={handleSend}>
          <input 
            type="text" 
            className="form-input flex-grow" 
            placeholder="Ask for a hairstyle recommendation..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary d-flex align-center justify-center" disabled={loading || !input.trim()}>
            <Send size={18} />
          </button>
        </form>

      </div>
    </div>
  );
};

export default AiAssistant;
