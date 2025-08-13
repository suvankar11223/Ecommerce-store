import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageCircle, FiX, FiSend, FiUser, FiBot, FiThumbsUp, FiThumbsDown, FiHelpCircle } from 'react-icons/fi';
import { 
  useGetChatSessionMutation,
  useSendMessageMutation,
  useRateSessionMutation,
  useGetFAQSuggestionsQuery,
  useEscalateToHumanMutation
} from '../redux/api/chatbotApiSlice';
import { v4 as uuidv4 } from 'uuid';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showFAQ, setShowFAQ] = useState(false);
  const messagesEndRef = useRef(null);

  const [getChatSession] = useGetChatSessionMutation();
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const [rateSession] = useRateSessionMutation();
  const [escalateToHuman] = useEscalateToHumanMutation();
  const { data: faqData } = useGetFAQSuggestionsQuery();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeChat = async () => {
    try {
      const guestId = localStorage.getItem('guestId') || uuidv4();
      localStorage.setItem('guestId', guestId);

      const result = await getChatSession({ guestId }).unwrap();
      setSessionId(result.data.sessionId);
      setMessages(result.data.messages || []);
    } catch (error) {
      console.error('Failed to initialize chat:', error);
      // Add fallback welcome message
      setMessages([{
        sender: 'bot',
        message: "Hello! I'm your AI shopping assistant. How can I help you today?",
        timestamp: new Date()
      }]);
      setSessionId(uuidv4());
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isSending) return;

    const userMessage = {
      sender: 'user',
      message: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const result = await sendMessage({
        sessionId,
        message: inputMessage
      }).unwrap();

      setIsTyping(false);
      const botMessage = {
        sender: 'bot',
        message: result.data.message,
        timestamp: new Date(),
        intent: result.data.intent
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      setIsTyping(false);
      const errorMessage = {
        sender: 'bot',
        message: "I'm sorry, I'm having trouble connecting right now. Please try again later or contact our support team.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleRating = async (selectedRating) => {
    setRating(selectedRating);
    try {
      await rateSession({
        sessionId,
        rating: selectedRating,
        feedback
      }).unwrap();
      setShowRating(false);
      const thankYouMessage = {
        sender: 'bot',
        message: "Thank you for your feedback! Is there anything else I can help you with?",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, thankYouMessage]);
    } catch (error) {
      console.error('Failed to submit rating:', error);
    }
  };

  const handleEscalate = async () => {
    try {
      await escalateToHuman({
        sessionId,
        reason: 'User requested human assistance'
      }).unwrap();
      const escalationMessage = {
        sender: 'bot',
        message: "I've connected you with our human support team. They'll be with you shortly!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, escalationMessage]);
    } catch (error) {
      console.error('Failed to escalate:', error);
    }
  };

  const handleFAQClick = (faq) => {
    const faqMessage = {
      sender: 'user',
      message: faq.question,
      timestamp: new Date()
    };
    const answerMessage = {
      sender: 'bot',
      message: faq.answer,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, faqMessage, answerMessage]);
    setShowFAQ(false);
  };

  const openChat = () => {
    setIsOpen(true);
    if (!sessionId) {
      initializeChat();
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <motion.button
        onClick={openChat}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-lg transition-all ${
          isOpen ? 'hidden' : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <FiMessageCircle size={24} />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
          <span className="text-xs text-white">!</span>
        </div>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-xl shadow-2xl z-50 flex flex-col border border-gray-200"
          >
            {/* Header */}
            <div className="bg-blue-600 text-white p-4 rounded-t-xl flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <FiBot size={18} />
                </div>
                <div>
                  <h3 className="font-semibold">AI Assistant</h3>
                  <p className="text-xs text-blue-200">Online</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowFAQ(!showFAQ)}
                  className="p-1 hover:bg-blue-500 rounded transition-colors"
                  title="FAQ"
                >
                  <FiHelpCircle size={18} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-blue-500 rounded transition-colors"
                >
                  <FiX size={18} />
                </button>
              </div>
            </div>

            {/* FAQ Panel */}
            {showFAQ && (
              <div className="border-b border-gray-200 p-3 bg-gray-50 max-h-32 overflow-y-auto">
                <h4 className="text-sm font-medium mb-2">Quick Questions:</h4>
                <div className="space-y-1">
                  {faqData?.data?.slice(0, 3).map((faq, index) => (
                    <button
                      key={index}
                      onClick={() => handleFAQClick(faq)}
                      className="block w-full text-left text-xs p-2 hover:bg-white rounded transition-colors"
                    >
                      {faq.question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start space-x-2`}>
                    <div className={`p-2 rounded-full ${message.sender === 'user' ? 'bg-blue-600' : 'bg-gray-200'}`}>
                      {message.sender === 'user' ? (
                        <FiUser size={16} className="text-white" />
                      ) : (
                        <FiBot size={16} className="text-gray-600" />
                      )}
                    </div>
                    <div className={`px-3 py-2 rounded-lg ${
                      message.sender === 'user' 
                        ? 'bg-blue-600 text-white ml-2' 
                        : 'bg-gray-100 text-gray-800 mr-2'
                    }`}>
                      <p className="text-sm">{message.message}</p>
                      <p className="text-xs opacity-75 mt-1">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {/* Typing Indicator */}
              {(isTyping || isSending) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="flex items-center space-x-2">
                    <div className="p-2 bg-gray-200 rounded-full">
                      <FiBot size={16} className="text-gray-600" />
                    </div>
                    <div className="bg-gray-100 px-3 py-2 rounded-lg">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Rating Section */}
            {showRating && (
              <div className="p-3 bg-gray-50 border-t border-gray-200">
                <p className="text-sm mb-2">How was your experience?</p>
                <div className="flex items-center space-x-2 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleRating(star)}
                      className={`p-1 rounded ${rating >= star ? 'text-yellow-400' : 'text-gray-300'}`}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Optional feedback..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full text-xs p-2 border rounded"
                />
              </div>
            )}

            {/* Input */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center space-x-2 mb-2">
                <button
                  onClick={handleEscalate}
                  className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                >
                  Talk to Human
                </button>
                <button
                  onClick={() => setShowRating(true)}
                  className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Rate Chat
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 p-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                  disabled={isSending}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={isSending || !inputMessage.trim()}
                  className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <FiSend size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
