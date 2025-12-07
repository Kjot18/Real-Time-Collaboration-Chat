# Real-Time Collaboration Chat

A real-time chat application built with ASP.NET Core and SignalR, featuring WebSocket-based communication for instant messaging.

## Features

- ✅ **Real-time chat** - Instant message delivery using SignalR WebSockets
- ✅ **User presence** - Track online/offline status of users
- ✅ **Typing indicators** - See when other users are typing
- ✅ **Message history** - View previous messages when joining the chat

## Tech Stack

- **ASP.NET Core 8.0** - Backend framework
- **SignalR** - Real-time communication library
- **WebSockets** - Underlying transport protocol
- **HTML/CSS/JavaScript** - Frontend interface

## Getting Started

### Prerequisites

- .NET 8.0 SDK or later
- A modern web browser

### Installation

1. Clone or navigate to the project directory:
   ```bash
   cd Real-Time-Collaboration-Chat
   ```

2. Restore dependencies:
   ```bash
   dotnet restore
   ```

3. Run the application:
   ```bash
   dotnet run
   ```

4. Open your browser and navigate to:
   ```
   https://localhost:5001
   ```
   or
   ```
   http://localhost:5000
   ```

   (The exact URL will be displayed in the console when you run `dotnet run`)

### Usage

1. Enter a username when prompted
2. Start chatting with other connected users
3. See real-time updates as users join, leave, and send messages
4. Typing indicators show when others are composing messages

## Project Structure

```
Real-Time-Collaboration-Chat/
├── Hubs/
│   └── ChatHub.cs          # SignalR hub for real-time communication
├── Models/
│   ├── ChatMessage.cs      # Message data model
│   └── UserInfo.cs         # User information model
├── Services/
│   ├── IChatService.cs      # Chat service interface
│   └── ChatService.cs      # In-memory message storage
├── wwwroot/
│   ├── css/
│   │   └── styles.css      # Application styles
│   ├── js/
│   │   └── chat.js         # Client-side SignalR logic
│   └── index.html          # Main HTML page
├── Program.cs              # Application entry point
└── RealTimeChat.csproj     # Project file
```

## How It Works

1. **SignalR Hub** (`ChatHub.cs`): Manages WebSocket connections and handles real-time events
2. **Chat Service** (`ChatService.cs`): Stores message history in memory (last 100 messages)
3. **Frontend** (`chat.js`): Connects to SignalR hub and handles UI updates
4. **User Presence**: Tracks connected users and broadcasts join/leave events
5. **Typing Indicators**: Debounced typing events to show when users are composing messages

## Features in Detail

### Real-Time Chat
- Messages are instantly delivered to all connected clients
- Uses SignalR's WebSocket transport for low-latency communication

### User Presence
- Automatically detects when users connect/disconnect
- Updates user list in real-time
- Shows online status indicator

### Typing Indicators
- Detects when users are typing
- Shows "X is typing..." message
- Automatically clears after 3 seconds of inactivity

### Message History
- Stores last 100 messages in memory
- New users receive message history upon joining
- Messages include username, content, and timestamp

## Development

### Building the Project

```bash
dotnet build
```

### Running in Development Mode

```bash
dotnet watch run
```

This will automatically restart the server when you make changes to the code.

## Notes

- Message history is stored in-memory and will be lost when the server restarts
- For production use, consider implementing persistent storage (database)
- The application uses CORS to allow cross-origin requests (configure appropriately for production)

## License

This project is open source and available for educational purposes.

