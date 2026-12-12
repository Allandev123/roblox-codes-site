---
title: "How a Global Announcement System Works in Roblox Studio"
seoTitle: "Global Announcements in Roblox Studio, Code Explained"
short: Global announcements in Studio
description: "How a free Roblox global announcement kit works, part by part: the /global chat command, MessagingService, RemoteEvents and the fading message."
summary: "A free kit that sends one message to every server of your game. How to set it up, and what each part of the code does, explained step by step."
published: 2026-12-12
updated: 2026-12-12
series: Roblox Studio guides
order: 1
image: global-announce-lead.webp
imageAlt: My global announcement showing in Roblox Studio after I typed /global this is a test in the chat
---
A **global announcement** is a message that shows up for every player in every server of your game at the same time, like the ones you see during admin abuse events. I tested a free kit for it in Roblox Studio, and this guide explains how it works, part by part, so you can change it for your own game.

**Credits:** the code is by **HowToRoblox**, who also made a full video tutorial about it, and the UI and kit are by **Boom**. The kit is free on the Creator Store: [Global Announcement Kit | ADMIN ABUSE](https://create.roblox.com/store/asset/104088659126136/Global-Announcement-Kit-ADMIN-ABUSE). If you just want it working, grab the kit and follow the setup below. If you want to understand it, read on.

![My test in Roblox Studio: I typed /global this is a test in the chat, and the announcement showed up in the middle of the screen with my name in red and the verified tick. My screenshot.](global-announce-test.webp)

## How to set it up

1. Get the kit from the Creator Store and insert it into your game from the Toolbox.
2. It drops a folder called **GlobalAnnouncementKit** into Workspace with three models inside: **Ungroup in ReplicatedStorage**, **Ungroup in ServerScriptService** and **Ungroup in StarterGui**.
3. Drag each model into the service in its name, then right-click it and choose **Ungroup**.
4. Open the server code and put **your own UserId** in the allowed list (more on that below).
5. Publish the game. MessagingService only works in a published game.

![The kit right after inserting it: one folder in Workspace with the three models to ungroup. My screenshot.](global-announce-kit-folder.webp)

When you're done, your Explorer should look like this:

![After ungrouping: Remotes and Templates in ReplicatedStorage, GlobalAnnouncementsServer in ServerScriptService, and Messages in StarterGui. My screenshot.](global-announce-explorer.webp)

| Where | What it is | What it does |
|---|---|---|
| ReplicatedStorage › Remotes | 2 RemoteEvents | Carry messages between the server and players |
| ReplicatedStorage › Templates | A message frame | The bar that gets copied for every announcement |
| ServerScriptService › GlobalAnnouncementsServer | Server code | Reads the chat command and talks to every server |
| StarterGui › Messages | ScreenGui with a LocalScript | Shows the announcements on each player's screen |

## The big picture

Before the code, here's what happens when you type `/global hello`:

1. **The server** in your game sees your chat message, checks that you're allowed, and builds the announcement.
2. It **publishes** the announcement with **MessagingService**, Roblox's way for servers of the same game to talk to each other.
3. **Every server** of your game (including yours) receives it.
4. Each server **fires a RemoteEvent** to all its players.
5. **Each player's screen** fades the message in, waits, and slides it out.

The reason it needs MessagingService is that a normal RemoteEvent only reaches players in the same server. To reach everyone in every server, the servers have to pass the message to each other first.

## The settings at the top

The server code starts with a few settings you can change:

![The settings at the top of the server code. My screenshot.](global-announce-settings.webp)

```lua
local ALLOWED_IDS = {501341371}
local PREFIX = "/global"
local READ_SPEED = 3
local MIN_DURATION = 5
local TOPIC = "GlobalAnnouncement"
local NAME_FONT_COLOR = {255, 70, 73}
local VERIFIED_ICON = utf8.char(0xE000)
```

- **ALLOWED_IDS** is the list of players who can send announcements. Replace the number with your own UserId (you can find it in the link to your Roblox profile). Add more IDs with commas for your admins.
- **PREFIX** is the chat command.
- **READ_SPEED** and **MIN_DURATION** decide how long a message stays on screen (explained below).
- **TOPIC** is the name of the "channel" the servers use to talk. It can be anything, as long as the sending and receiving side use the same one.
- **NAME_FONT_COLOR** is the color of your name, as red, green and blue from 0 to 255.
- **VERIFIED_ICON** is a special character Roblox draws as the blue verified tick. `0xE000` is its code.

## Reading the /global command

When an allowed player joins, the server listens to their chat:

```lua
player.Chatted:Connect(function(chat_message)
    local args = string.split(chat_message, " ")
    local command = string.lower(args[1])
    if command ~= PREFIX then
        return
    end
```

`string.split` cuts the message into words at every space. The first word is the command, and `string.lower` makes `/GLOBAL` and `/Global` work too. If the first word isn't `/global`, it's a normal chat message and the code stops there.

Next, it checks for an optional **duration** right after the command, like `/global 10 Admin abuse starts now!`:

```lua
    local duration = tonumber(args[2])
    local message_start = 3
    if not duration then
        message_start = 2
    end
```

`tonumber` turns `"10"` into the number 10, and gives back `nil` if the word isn't a number. So if the second word is a number, the message starts at word 3. If not, it starts at word 2. Then it glues the words back together with spaces:

```lua
    local message = ""
    for i = message_start, #args do
        message ..= args[i]
        if i ~= #args then
            message ..= " "
        end
    end
```

## How long the message stays

If you didn't give a duration, the code works one out from the length of the message:

```lua
function get_duration(duration, announcement)
    duration = tonumber(duration)
    if not duration then
        duration = math.max(
            string.len(announcement) / READ_SPEED,
            MIN_DURATION
        )
    end
    return duration
end
```

With a read speed of 3, a message of 60 characters stays for 20 seconds. `math.max` makes sure short messages still stay for at least 5 seconds.

## Adding your name and the verified tick

Before sending, the message gets your display name in color, the tick and a colon:

```lua
function format_announcement(player, announcement)
    local name = player.DisplayName
    local formatted_announcement =
        "<font color='rgb(" ..
        NAME_FONT_COLOR[1] .. "," ..
        NAME_FONT_COLOR[2] .. "," ..
        NAME_FONT_COLOR[3] .. ")'>" ..
        name .. "</font>" .. VERIFIED_ICON .. " : " .. announcement
    return formatted_announcement
end
```

This uses **rich text**, which works a bit like HTML. The `<font color='rgb(255,70,73)'>` tag colors only the text up to `</font>`, so just your name turns red. For this to work, the TextLabel in the message template has **RichText** turned on.

## Sending it to every server

Here's the part that makes it "global":

```lua
function send_announcement(player, announcement, duration)
    announcement = format_announcement(player, announcement)
    messaging_service:PublishAsync(
        TOPIC,
        {announcement, duration}
    )
end
```

`PublishAsync` sends a message on the topic to every server of the game. It only takes one value, so the announcement and duration are packed into a table.

Every server also **subscribes** to the same topic when it starts:

```lua
messaging_service:SubscribeAsync(TOPIC, function(message)
    local data = message.Data
    local announcement = data[1]
    local duration = data[2]
    display_remote:FireAllClients(announcement, duration)
end)
```

What arrives is a table with two fields: `Data` (what was sent) and `Sent` (when it was sent). The code takes the announcement and duration out of `Data` and fires the **DisplayGlobalAnnouncement** RemoteEvent to every player in that server.

## Showing it on screen

The **MessageHandler** LocalScript in StarterGui › Messages runs on each player's device. When the RemoteEvent fires, it copies the message template, puts the text in, fades it in, waits, and removes it:

```lua
function display_message(message, duration)
    local message_frame = message_template:Clone()
    message_frame.Background.TextLabel.Text = message
    message_appear(message_frame)
    message_frame.Parent = container
    task.wait(duration)
    message_disappear(message_frame)
end

display_remote.OnClientEvent:Connect(display_message)
```

`message_appear` sets the background, text and outline to fully see-through, then uses **TweenService** to fade them in over half a second and plays a sound. `message_disappear` fades them out while sliding the bar up, waits for the tween to finish, and then destroys the frame.

The template is built in two layers on purpose. The outer **Message** frame sits in a **UIListLayout**, which stacks the announcements and locks their position. The inner **Background** frame is free to move, so it can slide out without fighting the layout. The black bar fades out at both ends thanks to a **UIGradient**.

## The send panel for admins

Besides the chat command, allowed players get a small panel with a message box, a duration box and a Send button. The server only gives it to them:

```lua
local player_gui = player.PlayerGui
gui:Clone().Parent = player_gui

player.CharacterAdded:Connect(function()
    gui:Clone().Parent = player_gui
end)
```

The panel is stored inside the server code (not in StarterGui), so regular players never get a copy. It's added again on respawn, because PlayerGui is cleared when your character respawns.

When you press Send, the panel fires the **SendGlobalAnnouncement** RemoteEvent. The server checks the player again:

```lua
send_remote.OnServerEvent:Connect(function(player, announcement, duration)
    if not table.find(ALLOWED_IDS, player.UserId) then
        return
    end
    duration = get_duration(duration, announcement)
    send_announcement(player, announcement, duration)
end)
```

That second check matters. Hiding the panel isn't enough, because anyone can fire a RemoteEvent from their own device, panel or not. The server has to decide who is allowed, every time.

## How to test it

- **In Studio:** press Play and type `/global this is a test` in the chat. The message shows in your own test server, like in my screenshot at the top.
- **Across servers:** messages sent from Studio don't reach live servers. To see it travel between servers, publish the game and join two different live servers, for example on two devices or two accounts.

## Things I'd improve

The kit works, but if you put it in a real game, these are worth fixing:

- **Filter the text.** Roblox requires text that other players see to go through `TextService:FilterStringAsync`. The kit only lets admins send, but adding the filter keeps your game within the rules.
- **Wrap the MessagingService calls in `pcall`.** `PublishAsync` can fail if Roblox is busy or you send too many messages too fast, and an error there stops the announcement.
- **Watch out for `<` in messages.** Because the label uses rich text, a message like `<b` can break how it shows.
- **Use the disappear setting.** The code makes a separate `disappear_tween_info` but uses the appear one for both, so changing it does nothing until you swap it in.

## Common problems

| Problem | Fix |
|---|---|
| Nothing happens when I type /global | Check that your UserId is in ALLOWED_IDS and that the game is published |
| It works in Studio but not between servers | Join two live servers; Studio can't send to live servers |
| No name color or tick, just text with tags | Turn on RichText on the TextLabel in the template |
| The send panel is missing | Only players in ALLOWED_IDS get it |

Want more Roblox content? See [all the Roblox games with working codes](/#games).
