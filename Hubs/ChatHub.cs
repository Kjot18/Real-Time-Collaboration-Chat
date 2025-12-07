using Microsoft.AspNetCore.SignalR;
using RealTimeChat.Models;
using RealTimeChat.Services;

namespace RealTimeChat.Hubs;

public class ChatHub : Hub
{
    private readonly IChatService _chatService;
    private static readonly Dictionary<string, UserInfo> _connectedUsers = new();

    public ChatHub(IChatService chatService)
    {
        _chatService = chatService;
    }

    public override async Task OnConnectedAsync()
    {
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        if (_connectedUsers.TryGetValue(Context.ConnectionId, out var userInfo))
        {
            _connectedUsers.Remove(Context.ConnectionId);
            await Clients.All.SendAsync("UserDisconnected", userInfo.Username);
            await Clients.All.SendAsync("UpdateUserList", GetConnectedUsers());
        }
        await base.OnDisconnectedAsync(exception);
    }

    public async Task JoinChat(string username)
    {
        var userInfo = new UserInfo
        {
            Username = username,
            ConnectionId = Context.ConnectionId,
            ConnectedAt = DateTime.UtcNow
        };

        _connectedUsers[Context.ConnectionId] = userInfo;

        // Send message history to the newly connected user
        var messages = _chatService.GetMessageHistory();
        await Clients.Caller.SendAsync("ReceiveMessageHistory", messages);

        // Notify all clients about the new user
        await Clients.All.SendAsync("UserConnected", username);
        await Clients.All.SendAsync("UpdateUserList", GetConnectedUsers());
    }

    public async Task SendMessage(string username, string message)
    {
        var chatMessage = new ChatMessage
        {
            Username = username,
            Message = message,
            Timestamp = DateTime.UtcNow
        };

        _chatService.AddMessage(chatMessage);

        await Clients.All.SendAsync("ReceiveMessage", chatMessage);
    }

    public async Task SendTypingIndicator(string username, bool isTyping)
    {
        await Clients.Others.SendAsync("UserTyping", username, isTyping);
    }

    private List<string> GetConnectedUsers()
    {
        return _connectedUsers.Values.Select(u => u.Username).Distinct().ToList();
    }
}

