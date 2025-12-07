using RealTimeChat.Models;

namespace RealTimeChat.Services;

public interface IChatService
{
    void AddMessage(ChatMessage message);
    List<ChatMessage> GetMessageHistory();
}

