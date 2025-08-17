// Variáveis globais
let currentAudio = null;
let isAudioLoaded = false;

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    checkAIStatus();
});

// Inicializar aplicação
function initializeApp() {
    console.log('🤖 Assistente IA Web iniciado');
    
    // Configurar horário na mensagem inicial
    updateMessageTime();
    
    // Focar no campo de entrada
    document.getElementById('user-input').focus();
}

// Configurar event listeners
function setupEventListeners() {
    // Enter para enviar mensagem
    document.getElementById('user-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Upload de imagem
    document.getElementById('image-upload').addEventListener('change', function(e) {
        handleImageUpload(e);
    });
    
    // Upload de vídeo
    document.getElementById('video-upload').addEventListener('change', function(e) {
        handleVideoUpload(e);
    });
    
    // Upload de áudio
    document.getElementById('audio-upload').addEventListener('change', function(e) {
        handleAudioUpload(e);
    });
}

// Verificar status da IA
async function checkAIStatus() {
    try {
        const response = await fetch('/api/status');
        const data = await response.json();
        
        if (data.status === 'online') {
            updateStatus('🟢 Conectado', 'IA: Online');
        } else {
            updateStatus('🔴 Desconectado', 'IA: Offline');
        }
    } catch (error) {
        console.error('Erro ao verificar status da IA:', error);
        updateStatus('🔴 Erro de conexão', 'IA: Erro');
    }
}

// Atualizar status na interface
function updateStatus(connectionStatus, aiStatus) {
    document.getElementById('connection-status').textContent = connectionStatus;
    document.getElementById('ai-status').textContent = aiStatus;
}

// Enviar mensagem para a IA
async function sendMessage() {
    const userInput = document.getElementById('user-input');
    const message = userInput.value.trim();
    
    if (!message) {
        return;
    }
    
    // Adicionar mensagem do usuário à conversa
    addMessage(message, 'user');
    
    // Limpar campo de entrada
    userInput.value = '';
    
    // Desabilitar botão de envio
    const sendButton = document.getElementById('send-button');
    sendButton.disabled = true;
    sendButton.innerHTML = '<span class="loading"></span> Enviando...';
    
    try {
        // Enviar mensagem para a IA
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
            // Adicionar resposta da IA à conversa
            addMessage(data.response, 'ai');
            
            // Reproduzir áudio se disponível
            if (isAudioLoaded) {
                playAudio();
            }
        } else {
            addMessage('Desculpe, ocorreu um erro ao processar sua mensagem.', 'ai');
        }
        
    } catch (error) {
        console.error('Erro ao enviar mensagem:', error);
        addMessage('Erro de conexão. Tente novamente.', 'ai');
    } finally {
        // Reabilitar botão de envio
        sendButton.disabled = false;
        sendButton.textContent = 'Enviar';
        
        // Focar novamente no campo de entrada
        userInput.focus();
    }
}

// Adicionar mensagem à conversa
function addMessage(content, sender) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = message ${sender}-message fade-in;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    const senderName = sender === 'user' ? '👤 Você' : '🤖 Assistente IA';
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <strong>${senderName}:</strong> ${content}
        </div>
        <div class="message-time">${timeString}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    
    // Scroll para a última mensagem
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Atualizar horário da mensagem inicial
function updateMessageTime() {
    const timeElement = document.querySelector('.ai-message .message-time');
    if (timeElement) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('pt-BR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        timeElement.textContent = timeString;
    }
}

// Manipular upload de imagem
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const aiImage = document.getElementById('ai-image');
        const aiVideo = document.getElementById('ai-video');
        const aiPlaceholder = document.getElementById('ai-placeholder');
        
        // Esconder outros elementos
        aiVideo.style.display = 'none';
        aiPlaceholder.style.display = 'none';
        
        // Mostrar imagem
        aiImage.src = e.target.result;
        aiImage.style.display = 'block';
        
        console.log('Imagem carregada:', file.name);
        addMessage(Imagem "${file.name}" carregada com sucesso!, 'ai');
    };
    
    reader.readAsDataURL(file);
}

// Manipular upload de vídeo
function handleVideoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const aiImage = document.getElementById('ai-image');
        const aiVideo = document.getElementById('ai-video');
        const aiPlaceholder = document.getElementById('ai-placeholder');
        
        // Esconder outros elementos
        aiImage.style.display = 'none';
        aiPlaceholder.style.display = 'none';
        
        // Mostrar vídeo
        aiVideo.src = e.target.result;
        aiVideo.style.display = 'block';
        
        console.log('Vídeo carregado:', file.name);
        addMessage(Vídeo "${file.name}" carregado com sucesso!, 'ai');
    };
    
    reader.readAsDataURL(file);
}

// Manipular upload de áudio
function handleAudioUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const aiAudio = document.getElementById('ai-audio');
        aiAudio.src = e.target.result;
        currentAudio = aiAudio;
        isAudioLoaded = true;
        
        console.log('Áudio carregado:', file.name);
        addMessage(Áudio ("${file.name})" carregado com sucesso! Agora será reproduzido quando a IA responder., 'ai');
    };
    
    reader.readAsDataURL(file);
}

// Reproduzir áudio
function playAudio() {
    if (currentAudio && isAudioLoaded) {
        try {
            currentAudio.currentTime = 0; // Reiniciar do início
            currentAudio.play().catch(error => {
                console.log('Erro ao reproduzir áudio:', error);
                // Navegadores modernos podem bloquear autoplay
                console.log('Autoplay bloqueado pelo navegador');
            });
        } catch (error) {
            console.error('Erro ao reproduzir áudio:', error);
        }
    }
}

// Função para testar a conexão com a IA
async function testConnection() {
    try {
        const response = await fetch('/api/status');
        const data = await response.json();
        console.log('Status da IA:', data);
        return data.status === 'online';
    } catch (error) {
        console.error('Erro de conexão:', error);
        return false;
    }
}

// Função utilitária para formatar texto
function formatText(text) {
    // Converter quebras de linha em <br>
    return text.replace(/\n/g, '<br>');
}

// Função para limpar conversa (se necessário)
function clearChat() {
    const chatMessages = document.getElementById('chat-messages');
    chatMessages.innerHTML = `
        <div class="message ai-message">
            <div class="message-content">
                <strong>🤖 Assistente IA:</strong> Conversa limpa. Como posso ajudá-lo?
            </div>
            <div class="message-time">${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
    `;
}

// Verificar status periodicamente
setInterval(checkAIStatus, 30000); // A cada 30 segundos