---
title: "How to Make Cmdr Admin Commands in Roblox Studio"
seoTitle: "Cmdr Admin Commands in Roblox Studio: Setup and Code"
short: Cmdr admin commands in Studio
description: "How to add Cmdr admin commands to your Roblox game with the free Pro Cmdr model: setup, ranks, the F2 command bar, and how the code works part by part."
summary: "A free admin model built on Cmdr, with an F2 command bar, ranks and commands like fly, speed, kick and announce. How to set it up, what I had to fix, and how each part of the code works."
published: 2026-12-14
updated: 2026-12-14
series: Roblox Studio guides
order: 2
image: cmdr-lead.webp
imageAlt: My character turned into solid gold with the Cmdr command bar open in Roblox Studio after running size me 2 and gold me
---
**Cmdr** is a command bar for Roblox games. You press a key, a console slides open at the top of the screen, and you type commands like `speed me 50` or `kick SomePlayer`. It has autocomplete, checks every argument before it runs, and is what a lot of games use for their admin commands. I set it up in Roblox Studio with a free model called Pro Cmdr, and this guide explains how to install it, how the ranks work, and what each part of the code does.

**Credits:** Cmdr itself is made by **evaera** and is open source under the MIT License ([github.com/evaera/Cmdr](https://github.com/evaera/Cmdr)). The **Pro Cmdr** model that adds the ranks, the admin commands and the top bar button is by **odo0892** and is free on the Creator Store: [Pro Cmdr | Admin Commands](https://create.roblox.com/store/asset/93982607821203/Pro-Cmdr-Admin-Commands).

## How to set it up

1. Get the model from the Creator Store and insert it from the Toolbox.
2. Leave the **Pro Cmdr** folder in **Workspace**. You don't have to move anything: the **Loader** (a Script) puts every part in the right place when the game starts.
3. Open **CmdrPermissions** and add your staff (more on that below). The game creator is always an Owner, so for your own game you can skip this at first.
4. Press **Play**, then press **F2** or click the **>_** button in the top bar.

If your game has ban commands you want to use, also turn on **BanningEnabled** on the **Players** service. HTTP Requests are not needed.

![The Pro Cmdr folder in Workspace: Client, Server, Loader, Read and CmdrPermissions. My screenshot.](cmdr-explorer.webp)

| Part | What it is | What it does |
|---|---|---|
| Client | 3 LocalScripts | The F2 key, the top bar button and the fly controls |
| Server › Cmdr | The Cmdr module | The command bar itself, plus every command and type |
| Loader | Script | Moves the parts into place and starts Cmdr |
| Read | Script with only comments | The setup notes and the update log |
| CmdrPermissions | ModuleScript | Your staff list and which rank each command needs |

## What I had to fix

When I first pressed Play, **nothing happened**. No button in the top bar, and F2 did nothing. The output didn't show any error either.

The reason: my test place wasn't published yet. Pro Cmdr gives the Owner rank to the game creator by checking `game.CreatorId`, and in a place that was never published that number is **0**. So in Studio I had no rank, and the command bar stays locked for anyone below Moderator.

I fixed it in **CmdrPermissions** with a new setting, `StudioTesterIsOwner`. When you press Play in Studio you test with your own account, which has a normal UserId above 0, so the code makes that account an Owner, but only in Studio:

```lua
if RunService:IsStudio() then
    -- Play in Studio uses your own account (a real, positive UserId)
    if Settings.StudioTesterIsOwner and userId > 0 then
        return Ranks.Owner
    end
    -- Local Server test players: Player1 = -1, Player2 = -2, ...
    if Settings.StudioPlayer1IsOwner and userId == -1 then
        return Ranks.Owner
    end
end
```

`RunService:IsStudio()` is always false in a live game, so this can't give anyone a rank on Roblox. If you'd rather not change the code, publishing the place once (File › Publish to Roblox) also fixes it, because then `CreatorId` is your UserId.

The second thing was a small display bug: while typing, my text was drawn **on top of** the `AllanIsGreasy@Cmdr$` prompt. Cmdr measures how wide the prompt is with `TextBounds`, but it does that while the bar is still hidden, when `TextBounds` is still 0. I changed it to measure the text with `TextService:GetTextSize`, which works even when the label isn't on screen, and to measure again once the font has loaded. After that, the text lines up:

![The command bar with the fix: the prompt, then my command, and autocomplete showing what the speed argument needs. My screenshot.](cmdr-command-bar.webp)

## Using the command bar

Press **F2** (or the top bar button) and type a command. As you type, a box under the cursor tells you what the next argument is, and `Tab` fills in names for you. Type `help` to see every command you can use:

![Part of the list the help command prints. Lines marked Alias are short versions of other commands. My screenshot.](cmdr-help.webp)

A few I tried:

| Command | What it did |
|---|---|
| `speed me 50` | Set my walk speed to 50 |
| `size me 2` | Made my character twice as big |
| `gold me` | Turned me into solid gold (`gold me false` resets it) |
| `announce Welcome to my test place` | Showed a banner to every player in the server |
| `admins` | Listed the staff in the server and their rank |
| `logs` | Showed the last commands people ran |

`me` is a shortcut for yourself. You can also use a player name, `all` for everyone, or `others` for everyone but you.

![The admins and logs commands: I'm listed as Owner, and logs shows the commands I ran a few seconds before. My screenshot.](cmdr-admins-logs.webp)

## The ranks

Pro Cmdr has four ranks. A higher rank can do everything a lower one can:

| Rank | Number | What it can do |
|---|---|---|
| Owner | 3 | Every command, including shutdown |
| Admin | 2 | Ban, announce, music, god, heal, fly, give and the other admin commands |
| Moderator | 1 | Kick, teleport, jail, freeze, respawn, pm, view, admins |
| Player | 0 | Help and the basic utility commands |

You set them in **CmdrPermissions**:

![The top of CmdrPermissions, explaining UserIds and what each rank can do. My screenshot.](cmdr-permissions.webp)

```lua
Owners = {
    12345678,
},
Admins = {
    11111111, 22222222,
},
Moderators = {
},
```

Use **UserIds**, not usernames, when you can. You find a UserId in the link to someone's profile: in `roblox.com/users/12345678/profile` it's `12345678`. A UserId never changes, but a username does, and if someone takes an old username they would get that rank too. There are also `OwnerUsernames`, `AdminUsernames` and `ModeratorUsernames` lists if you really want names.

To change which rank a command needs, use `CommandRanks`:

```lua
CommandRanks = {
    give = "Moderator",
    announce = "Moderator",
},
```

## How it works

### The Loader moves everything into place

Anything in Workspace is copied to every player, so server code can't stay there. The first thing the **Loader** does is move the Cmdr module and the permissions out of reach:

```lua
cmdrModule.Parent = ServerScriptService
permissionsModule.Parent = ServerScriptService

for _, clientScript in clientFolder:GetChildren() do
    installClientScript(clientScript)
end
```

`installClientScript` puts each LocalScript into **StarterPlayerScripts**, so every player who joins gets a copy. Players who joined before the Loader ran don't get StarterPlayerScripts again, so it also hands them a copy directly.

Then it starts Cmdr:

```lua
local Cmdr = require(cmdrModule)
local Permissions = require(permissionsModule)

Permissions.Start()
Cmdr:RegisterDefaultCommands()
Cmdr:RegisterHooksIn(cmdrModule.Hooks)
```

`require(cmdrModule)` is the moment Cmdr sets itself up and creates a copy called **CmdrClient** in ReplicatedStorage for the players. `RegisterDefaultCommands` loads every command in the BuiltInCommands folder, and `RegisterHooksIn` loads the permission check (below).

Before any of this, the Loader looks for a **CmdrClient** that's already in ReplicatedStorage. If it finds one, another admin system using Cmdr is in the game, and it stops instead of running two at once.

### Every player gets a rank

`Permissions.Start` works out each player's rank when they join and saves it on the player as an **attribute**:

```lua
local function assign(player: Player)
    player:SetAttribute(RANK_ATTRIBUTE, computeRank(player))
end

Players.PlayerAdded:Connect(assign)
```

An attribute is a value you can stick on any instance. Only the server can set it, but players can read it. That's useful here: the server decides your rank, and your own device can read it to know whether to show the button, without ever seeing the staff list. The list stays in CmdrPermissions, which never leaves the server.

### A command is two small files

Each command has a **definition** that both the server and players get, and a **server** file that does the work. Here is `speed`:

```lua
return {
    Name = "speed";
    Aliases = {};
    Description = "change player's speed";
    Group = "DefaultAdmin";
    Args = {
        {
            Type = "players";
            Name = "victims";
            Description = "The players to change speed.";
        };
        {
            Type = "number";
            Name = "speed";
            Description = "The speed to set";
        };
    };
}
```

The `Args` list is what makes the autocomplete work. Cmdr knows the first argument is `players`, so it suggests player names, and that the second is a `number`, so it turns the text red if you type letters. By the time the command runs, `me` has already been turned into a list of Player objects and `"50"` into the number 50.

The server file, **speedServer**, gets those ready-made values:

```lua
return function(_, players, speed)
    local changedCount = 0
    for _, player in players do
        local humanoid = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
        if humanoid then
            humanoid.WalkSpeed = speed
            changedCount += 1
        end
    end

    return ("Set the speed of %d player(s) to %g."):format(changedCount, speed)
end
```

The first value is the command **context** (who ran it, the raw text and so on), which speed doesn't need, so it's named `_`. Whatever the function returns is printed in the command bar, which is where "Set the speed of 1 player(s) to 50." came from.

To make your own command, copy a pair like this, rename them (for example `jumpheight` and `jumpheightServer`), and change the code. Keep the `Server` at the end of the second name, because that's how Cmdr matches them.

### The permission check runs before every command

The file in **Server › Cmdr › Hooks › Admins** registers a **BeforeRun hook**: a function Cmdr calls before running any command. If it returns text, the command is cancelled and the text is shown instead.

```lua
local rank = getRank(executor)
if rank < required then
    return ("You need the %s rank to use '%s'."):format(RANK_NAMES[required], context.Name)
end
```

It also blocks some things a rank alone wouldn't:

- You can't use a command on someone with a **higher** rank, and you can't kick, ban, kill, jail or freeze someone with the **same** rank.
- You can't kick or ban **yourself**.
- Only Admins and Owners can kick, ban, kill, jail or freeze **more than one player at once**.
- A player can run at most **10 commands every 5 seconds**.
- Numbers like `inf` and `nan` are refused, so nobody can set a speed of infinity.

The hook runs on the player's device too, so they get the "you need the Admin rank" message right away. But only the server's check counts. Someone could change what their own device does, so the server checks again every time, no matter what the button or the bar did.

### The F2 key and the top bar button

**CmdrClientLoader** sets the key and locks the bar for normal players:

```lua
Cmdr:SetActivationKeys({ Enum.KeyCode.F2 })

local function updateAccess()
    local rank = player:GetAttribute(RANK_ATTRIBUTE)
    local isStaff = typeof(rank) == "number" and rank >= MIN_RANK
    Cmdr:SetEnabled(isStaff)
end

player:GetAttributeChangedSignal(RANK_ATTRIBUTE):Connect(updateAccess)
```

To use another key, change `Enum.KeyCode.F2`, for example to `Enum.KeyCode.Semicolon`. It listens for changes to the rank attribute, because the server sets it a moment after you join.

**CmdrUiButton** draws the round **>_** button next to the Roblox buttons in the top bar. It uses `GuiService.TopbarInset` to find where the Roblox buttons end, so it lines up on PC, phone and console, and it turns white while the bar is open.

## How to test without permission

You're an Owner when you test, so every command works. To see what a normal player sees:

1. Open the **Test** tab, set **Clients and Servers** to **2 players**, and start a **Local Server**.
2. Player1 is an Owner (that's `StudioPlayer1IsOwner`). Use the **Player2** window: there's no button, F2 does nothing, and every admin command is refused.

## Common problems

| Problem | Fix |
|---|---|
| No button and F2 does nothing in Studio | Publish the place once, or use the `StudioTesterIsOwner` fix above |
| "Another Cmdr is already in this game" in the output | Remove the other admin model that uses Cmdr. Only one can run |
| Ban commands fail | Turn on BanningEnabled on the Players service |
| A staff member lost their rank | They changed their username. Use their UserId instead |
| My own command says it's blocked | Its `Group` isn't in the hook's rank list. Use `DefaultAdmin` or add the group to `GROUP_RANKS` |

If you're building more systems for your game, my guide on [global announcements in Roblox Studio](/guides/roblox-studio-global-announcement-system/) shows how to send a message to every server at once. Or see [all my Roblox guides](/articles/).
