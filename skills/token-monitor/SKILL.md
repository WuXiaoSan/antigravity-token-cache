---
name: token-monitor
description: Open the Antigravity Token & Cache side panel locked to the current conversation, displaying actual backend model ID, token breakdown, prompt cache hit rate, tok/s speed, TTFT, and estimated API cost.
---

# Antigravity Token & Cache

When the user runs `/token-monitor` or asks to open or refresh the Antigravity Token & Cache panel for the current conversation:

1. Call `call_mcp_tool` on server `token-monitor_token-monitor`, tool `open_token_monitor`, passing the **current conversation's exact ID** in `Arguments`:
   ```json
   { "conversationId": "<current-conversation-id>" }
   ```
   (Use the active conversation ID from `<user_information>` `Conversation ID` or `$ANTIGRAVITY_CONVERSATION_ID`.)
2. Passing `conversationId` ensures this conversation's side panel tab stays locked strictly to this conversation and will not jump to other conversations.
3. Briefly report the actual backend model, latest cache hit rate, speed/TTFT, cumulative token counts, and estimated API cost returned by the tool.
