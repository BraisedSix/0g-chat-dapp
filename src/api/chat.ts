const API_BASE = 'http://localhost:3001/api';

export interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export interface Provider {
    model: string;
    providerAddress: string;
}

export const chatAPI = {
    getProviders: async (): Promise<Provider[]> => {
        const res = await fetch(`${API_BASE}/providers`);
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    },

    sendMessage: async (messages: Message[], model: string) => {
        const res = await fetch(`${API_BASE}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages, model }),  // 传 model
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(err);
        }
        return res.json();
    },
};