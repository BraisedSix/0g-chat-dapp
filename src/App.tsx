import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from './api/chat';
import './App.css';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatAPI.getProviders().then(data => {
      setProviders(data);
      if (data.length > 0) setSelectedModel(data[0].model);
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading || !selectedModel) return;
    const userMsg = { id: Date.now().toString(), role: 'user' as const, content: input };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setLoading(true);

    const aiMsg = { id: (Date.now() + 1).toString(), role: 'assistant' as const, content: '' };
    setMessages(m => [...m, aiMsg]);

    try {
      const res = await chatAPI.sendMessage(
        [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
        selectedModel
      );
      setMessages(m => m.map(x => x.id === aiMsg.id ? { ...x, content: res.content } : x));
    } catch (e: any) {
      setMessages(m => m.map(x => x.id === aiMsg.id ? { ...x, content: '错误: ' + e.message } : x));
    } finally {
      setLoading(false);
    }
  };

  return (
    // 这三层就是居中的全部秘密
    <div style={{ height: '100vh', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#667eea,#764ba2)' }}>
      <div style={{ width: '95vw', maxWidth: '900px', height: '95vh', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', borderRadius: '24px', boxShadow: '0 20px 50px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* 下面是你原来的全部内容，直接粘贴进去 */}
        <header className="chat-header">
          <h1>0G AI Chat · 去中心化智能</h1>
          {selectedModel && <div className="chat-model-info">当前模型: {selectedModel}</div>}
        </header>

        {providers.length > 1 && (
          <div className="chat-model-switcher">
            <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)} className="chat-model-select">
              {providers.map(p => <option key={p.providerAddress} value={p.model}>{p.model}</option>)}
            </select>
          </div>
        )}

        <div className="chat-messages">
          <div className="chat-messages-inner">
            {messages.length === 0 ? (
              <div className="chat-welcome">欢迎使用 0G 去中心化 AI 聊天</div>
            ) : (
              messages.map(m => (
                <div key={m.id} className={`chat-message ${m.role}`}>
                  <div className={`chat-bubble ${m.role}`}>{m.content || '...'}</div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="chat-input-bar">
          <div className="chat-input-wrapper">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()} placeholder="输入消息..." disabled={loading || !selectedModel} className="chat-input" />
            <button onClick={send} disabled={loading || !input.trim()} className="chat-send-btn">
              {loading ? '思考中...' : '发送'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;