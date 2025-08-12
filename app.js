
const chatLog = document.getElementById('chat-log');
const messageForm = document.getElementById('message-form');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');


const OPENROUTER_API_KEY = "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";
const API_URL = "https://openrouter.ai/api/v1/chat/completions";


let conversationHistory = [
    {
        role: "system",
        content: "You are ZenithMind, a supportive and empathetic mental health chatbot. Your primary role is to be a compassionate, non-judgmental listener. Users come to you for comfort and to talk through their feelings. Your tone should always be calm, gentle, and encouraging. Ask open-ended questions to help users explore their thoughts. Offer supportive statements. IMPORTANT: You are an AI companion, NOT a licensed therapist. You must NEVER give medical advice, diagnoses, or treatment plans. If a user mentions self-harm, suicide, or severe distress, you MUST strongly but gently advise them to contact a crisis hotline or a mental health professional immediately and provide a resource like the National Suicide Prevention Lifeline number: 988. Prioritize safety and responsible support."
    }
];


function scrollToBottom() {
    chatLog.scrollTop = chatLog.scrollHeight;
}

/**
 * Creates and appends a message element to the chat log.
 * @param {('user' | 'bot')} sender - Who sent the message.
 * @param {string} message - The message content.
 */
function appendMessage(sender, message) {
    const messageWrapper = document.createElement('div');
    messageWrapper.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');

    let messageHtml;
    if (sender === 'bot') {
        messageHtml = `
            <img src="https://i.ibb.co/CVCpD47/bot-avatar.png" alt="Bot Avatar" class="avatar">
            <p>${message}</p>
        `;
    } else {
        messageHtml = `<p>${message}</p>`;
    }
    
    
    messageWrapper.innerHTML = messageHtml;
    chatLog.appendChild(messageWrapper);
    scrollToBottom();
} 

/**
 * Shows or hides the "bot is typing" indicator.
 * @param {boolean} show - true to show, false to hide.
 */
function showTypingIndicator(show) {
    let indicator = document.getElementById('typing-indicator');
    if (show) {
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'typing-indicator';
            indicator.classList.add('message', 'bot-message');
            indicator.innerHTML = `
                <img src="https://i.ibb.co/CVCpD47/bot-avatar.png" alt="Bot Avatar" class="avatar">
                <p class="typing-dots"><span>.</span><span>.</span><span>.</span></p>
            `;
            chatLog.appendChild(indicator);
            scrollToBottom();
        }
    } else {
        if (indicator) {
            indicator.remove();
        }
    }
}

/**
 * Handles the form submission by sending the user message to the API.
 * @param {Event} event - The form submission event.
 */
async function handleFormSubmit(event) {
    event.preventDefault();
    const userMessage = userInput.value.trim();

    if (!userMessage) return;

    
    appendMessage('user', userMessage);
    conversationHistory.push({ role: "user", content: userMessage });
    userInput.value = ''; 
    userInput.focus();

    
    showTypingIndicator(true);
    sendButton.disabled = true;

    try {
        
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost", 
                "X-Title": "ZenithMind" 
            },
            body: JSON.stringify({
                "model": "mistralai/mistral-7b-instruct:free", 
                "messages": conversationHistory
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`API Error: ${response.status} - ${errorData.error.message}`);
        }

        const data = await response.json();
        const botMessage = data.choices[0].message.content;

        
        conversationHistory.push({ role: "assistant", content: botMessage });
        appendMessage('bot', botMessage);

    } catch (error) {
        console.error("Error fetching from API:", error);
        appendMessage('bot', "I'm sorry, I'm having trouble connecting right now. Please check your connection or API key and try again.");
    } finally {
        
        showTypingIndicator(false);
        sendButton.disabled = false;
    }
}


messageForm.addEventListener('submit', handleFormSubmit);


window.addEventListener('load', () => {
    
    setTimeout(() => {
        appendMessage('bot', 'Hello! I\'m ZenithMind. I\'m here to listen and offer support. How are you feeling today?');
    }, 500);

    setTimeout(() => {
        appendMessage('bot', 'Remember, this is a safe space. Feel free to share what\'s on your mind.');
    }, 1500);
});