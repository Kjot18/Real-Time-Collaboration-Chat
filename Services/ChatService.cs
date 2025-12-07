using RealTimeChat.Models;

namespace RealTimeChat.Services;

public class ChatService : IChatService
{
    private readonly List<ChatMessage> _messageHistory = new();
    private readonly int _maxHistorySize = 100;

    public void AddMessage(ChatMessage message)
    {
        _messageHistory.Add(message);
        
        // Keep only the last N messages in memory
        if (_messageHistory.Count > _maxHistorySize)
        {
            _messageHistory.RemoveAt(0);
        }
    }

    public List<ChatMessage> GetMessageHistory()
    {
        return new List<ChatMessage>(_messageHistory);
    }
}

