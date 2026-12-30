# Sentences

The sentences you give your agents again and again, one press away. A mod for the [Weavr](https://weavr.dev) app.

![The Weavr window with five sentences on the right, above them the agent they go to](pictures/overview.png)

The pictures show a made-up shop. “Demo Agent” stands for the coding agent you use.

## What you get

A panel on the right side of the window. At the top is the agent that gets the sentences, below it are the sentences, and at the bottom is a field for a new one. Three sentences are there to begin with:

- Run all tests and tell me which ones fail.
- Tell me in three sentences what you did and what is still open.
- Look at your last change again as a strict reviewer and tell me what you find.

By itself it sends nothing. A sentence goes only after you pressed it. It speaks English and Turkish, as the app does.

The panel takes the colours of the app, dark or light, or those of a theme:

![The same panel in the light colours of the app](pictures/overview-light.png)

## How to use it

1. **Choose who gets it.** At first that is the agent in the terminal in front. Press the line at the top to choose another one, also from another workspace.

   ![The list of agents is open: The agent in front, and four agents with their workspaces](pictures/choose.png)

2. **Press a sentence.** Weavr shows you the line and to whom it goes. Press **Send**, and it is typed as soon as the agent is free. The panel then says whether it was given.

   ![Weavr asks before the line goes: Sentences wants to write to refund-limit, with the buttons Not now and Send](pictures/give.png)

3. **Add one:** write it in the field at the bottom and press Enter.
4. **Change one or take it out:** the cross takes a sentence out of the list and into the field. Change it there and press Enter, or leave it out.

   ![A sentence was taken out of the list and stands in the field at the bottom](pictures/change.png)

The cross at the top closes the panel. **Show Sentences** in the command list (`F1`) brings it back.

## Give sentences to others, and take theirs

**Export**, at the bottom, makes one text of the sentences that are on. The page shows all that goes out: these sentences and nothing else, not your agents, terminals or workspaces. **Copy** puts it on the clipboard. Paste it into a chat, or keep it in a file.

![The page Export: five sentences, each with a switch, and the button Copy](pictures/export.png)

**Import** takes such a text, also from among other words in a chat:

![The page Import: what came in, sentence by sentence and in full, above the button Import 3 sentences](pictures/import.png)

- You see every sentence in full before anything is kept, and turn off what you do not want. One that you have already is not added again.
- **Nothing is sent.** A sentence from somebody else goes to an agent as yours do: when you press it in the list. Read it first, above all if you turned on **Lines for agents without asking**.
- One thing that the mod does not know refuses the whole text, and the page says what it is. So does a sign that cannot be seen, for the agent would read it and you would not.
- A text has at most 100 sentences, and a sentence at most 4000 characters.

## Settings

Press the sign with the two sliders at the top of the panel. Weavr has these for every mod like this one:

| Setting | At first | What it does |
| --- | --- | --- |
| Where it stands | Right | Left, right, top, bottom, or in a window over the terminals |
| Lines for agents without asking | off | A sentence goes to the agent without being shown to you first |

## What it may do

| Permission | Why |
| --- | --- |
| `terminals` | To show which agents there are and which one is in front |
| `send` | To give the agent the sentence. You see every line first, unless you turn that off in the settings |

It cannot see what is written in a terminal, and it talks to nobody. The sentences stay on this computer unless you copy them with **Export**.

## Good to know

- If the agent you chose is gone, nobody else gets what was meant for it. The panel asks you to choose again.
- After a restart of the app it is the agent in front again.
- A line waits up to ten minutes for an agent that is not free. After that it is not sent, and the panel says so.
- Removing the mod removes the sentences.

## Install

1. In the Weavr app open **Settings → Mods and themes → Browse** and choose **Sentences**.
2. Press **Install**. It is copied to your computer, and nothing changes yet.
3. A window names what it may do. Read it and press **Turn on**.

Without the list it works too: enter `weavr-dev/mod-snippets` at the end of **Installed**.

To take it away, choose **Details** beside it under **Installed**, then **Remove**.

## Change it

Fork this repository and enter the address of your fork in the app. Or change the copy on your computer: **Open the folder** on the same page leads there, and the panel follows what you save. Installing this mod again replaces your changes; the app asks before it does. What a mod can do is in the [guide for authors](https://github.com/weavr-dev/weavr-app/blob/main/docs/mods.md).

| File | What is in it |
| --- | --- |
| [`main.js`](main.js) | The panel and its two pages |
| [`share.js`](share.js) | Sentences as a text for others, and what is taken from such a text |
| [`words.js`](words.js) | All that the panel says, in English and Turkish |
| [`test`](test) | `node --test` runs them. They need nothing but Node |

## Licence

[Apache-2.0](LICENSE). Copyright 2026 The Weavr authors.
