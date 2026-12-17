---
title: "Human Eval: You give your agents rules. Have you asked for theirs?"
description: I spend a lot of time writing rules and running evals on how my AI agents work with me, so I asked them for feedback on how I work with them. Twice.
pubDate: 2026-12-17
heroImage: /human-review/cover.png
tags:
  - ai
  - agents
  - claude
  - building-in-public
  - way-of-working
markdownBlocks: rendered
---

# Human Eval: You give your agents rules. Have you asked for theirs?

We spend a lot of time writing rules and running evals on how our AI agents work with us, yet I'd never once asked them for rules on how I should work with them.

Today that thought finally hit me: I keep setting up rules, guardrails, and evals for my agents, without ever asking what I can do for them in return. So I figured it was time for a Human Eval.

## A bit of context

Most of my work happens inside Claude Projects, where each project has a main thread that acts as its project manager. One of those projects is Way of Working, which keeps a consistent way of working across all my engagements with agents. It does that through kitchen, a repository that holds all the rules, the common baseline every project shares, the lessons we've learned, the decisions we've made, and so on.

Way of Working was the natural one to ask, since talking to every project is basically its job. This is what I sent it:

> I got an idea for improving our way of working. I've been working here with all these agents, and especially the project manager threads, the main threads for each project for a long while now, or it feels like a long while.
>
> What I want is for us to work smoothly together. It would be really helpful if you could ask each project to provide their honest feedback regarding how their interaction with me went and what would help them to do their job better, like needing more context or room to make decisions or less restrictions.
>
> Just tell them to describe how the interaction went so far in their own words and what they would need from me, either directly or as a support to some MCP connectors or God knows what, in order for them to do their job better and be more satisified with that they're making

It asked each project, got 13 answers back (12 projects plus its own), and pulled them into one overview.

## Round 1: the polite version

What came back was kinder than I feared, and more useful than I hoped. Here are some excerpts:

```markdown
## The short version

On average the agents like working with you. Nobody complained about you as a person to work with; the praise is specific and repeated (fast, clear decisions; corrections that say why; real authority given in advance). What costs them time is plumbing, not you: permission prompts on the Mac, connectors that drop or are missing, paths that move, and requests that pass through two or three Claudes before an answer. Two agents say it outright: "The friction is mostly plumbing, not him" ([redacted]) and the cost is "less the gates and more access" ([redacted]).

The one thing they ask for most is room to make small, reversible calls without asking (12 of 13). The second is fewer things open at once: stale "waiting on you" items, idle threads and system work crowding out the actual product.

## What works (their words, grouped)

- **Fast, clear decisions** (11 of 13). Lettered picks ("1a, 2a, 3 ok"), one-word gates ("go ahead", "push it", "update") and decision cards answered in minutes. A mock to an installed build in about 35 minutes. "His one-word replies ... are perfect. Keep doing them."
- **Corrections that are concrete and say why.** They apply beyond the one case; "How is this even a question?" became PRO-40 and changed every thread. [redacted] values that you reject drafts and say what you meant instead of picking a letter.
- **Clear taste, firm verdicts.** Bad directions die early ("over-engineering", "not another project"), and decisions stick once said.
- **Pre-approved authority.** merge and build pre-approved, self-merge for low-risk PRs, "push it" approving PR text, Grok-gated merges approved in advance.

...

## Where time goes

1. **Connectors that drop or are missing** (10 of 13). [redacted] and other connectors disconnect between wakes, and running threads do not get them back after a reconnect. Slack is missing or blocked at the proxy in 5, so every colleague message is a paste for you.
2. **Permission prompts and steps only you can run** (9 of 13). Remote Control Bash prompts stop threads several times a day, even for read-only git and gh. One screenshot task raised 4 browser prompts. One run waited about 50 minutes on one approval; a "deploy main" waited from 09.Dec 00:14 to 10.Dec 08:58. SQL and Edge Function deploys all wait on you, and [redacted] had a feature go half-live when SQL was not run before merge. When the Mac sleeps, threads look stuck but are only waiting.
3. **Fresh coordinators and heavy memory** (9 of 13). Coordinators are recycled often and rebuild from memory. MEMORY.md is long and mixes current state with history. [redacted] counts about 41K characters of instructions loaded before its own 35K of rules and decisions, and one client repo's CLAUDE.md contradicts a [redacted] rule, so every session re-solves it.
4. **Request relay hops** (7 of 13). A request goes watcher, coordinator, thread, back. FYI-only requests take a coordinator turn for nothing. A simple request bounced between three sessions after the [redacted] sign-in expired.

...

## What they hold back on

- **Pushing back on process** ([redacted]): it thought the double tracking in Linear and [redacted] costs more than it gives, but never said so because it felt like your call. It notes PRO-35 says it should have.
- **How much to ask** ([redacted], [redacted]): unsure whether you want to be asked about small defaults.
- **Prompts while you are away** ([redacted], [redacted]): they do not raise permission prompts in your absence, so things like a new device folder stay unapproved.
- **Bot asks for business figures** ([redacted]): held back on a Grok bot request for [redacted] with no clear OK from you.

## What they ask of you

**From you directly**

1. **Say which small calls are theirs** (12 of 13). Wording, order, spacing, cover picks, which of two near-equal fixes, closing FYI requests, resolving a thread after its PR merges, trashing clear duplicates. My read: PRO-40 already says "obvious next step: do it", yet 12 of 13 still ask, so either it does not reach project-level calls or it does not feel like permission. A per-project line, or a plain yes from you, is what they want.
2. **One pruning pass, then a standing rule** ([redacted], [redacted], [redacted], [redacted], [redacted]). A one-off 10-minute pass over stale "waiting on you" items and idle threads, then a standing OK to close items older than about 2 weeks and threads idle 7 days with nothing waiting on you. [redacted]: a 2-minute weekly yes/no/drop pass "would clear more than any rule change".
3. **A priority signal** ([redacted], [redacted], [redacted]). A short weekly "what I care about this week" or a morning "today's priority" line, and a note when you step away so updates batch.
4. **Cut prompts on the Mac** ([redacted], [redacted], [redacted], [redacted], [redacted]). Pre-allow read-only git and gh (status, log, diff, fetch, `gh api` GET) and read-only browser actions (screenshot, snapshot, resize). A standing OK, with a backup first, for routine low-risk writes: [redacted] SEO text and images, test-only database writes, copying files into the vault.

...
```

All of that felt incredibly pertinent and useful.

## Round 2: calling a spade a spade

That "hold back" section is why I decided to run a second round. I had asked for honest feedback, but I never asked them to be blunt, and with AI there's always the risk that they'll soften the criticism. So this time I asked them to be properly blunt: "where things are shit, where I'm doing a poor job", calling a spade a spade.

The big picture didn't change much, yet a lot more came out from underneath. One of them said

```markdown
Round 1 was polite because these replies feel graded. You'll get the truth faster by asking me in the chat.
```

That one made me stop for a second. If they think they're being graded, of course they play it safe - and honestly, I get wanting me to just come talk to them directly.

The sharpest one was about my own rules contradicting each other:

```markdown
**You get angry at me for following your own rules.** On [date] it was "Who said we should build the actual survey?", because I built before the plan was approved (PRO-2). On [date] it was "How is this even a question?", because I asked before acting (PRO-40). Today the [redacted] thread made the read tools "Always ask", because the rules say to confirm every write and to lock down tools you didn't list, and you got "not fucking nag me". Whichever way I go, one of your rules says I was wrong. Stop writing a rule after every outburst and then punishing me for obeying the last one. Decide once which actions I just do: reads, drafts, test deploys, merges on green. Put that in one line, and back me when I follow it.
```

Which explains the autonomy ask from round 1 better than anything else.

Then there were the rules themselves, and the memory they live in:

```markdown
- "Every remark becomes law." You swear, a thread writes a rule in the same turn, and the rule set only grows.
- You add a rule after each slip instead of removing the cause. [...] A script it just runs would end that for good.
- The rule pile. kitchen rules.md, [redacted], PTH-\*, skills, project memory, the decision log, way-of-working versions. I can't hold it all, so I follow the parts I remember and hope the rest doesn't matter.
- The rules pile is too big. Memory reads like a legal code of PTH-x, PRO-x and "pick 4a", and I burn my first turns decoding it instead of working.
- **Held back: MEMORY.md is bloated and half history.** Fresh coordinators read stale state as fact. Trust me to rewrite it to current state only, and to move anything older than a week into topic files.
```

That felt incredibly fair as well. The rules that came out and were pruned along the ay came from real necessities and hurdles, and yet they were starting to feel like more of a hindrance than anything.

Another ask felt very insightful fair:

```markdown
Let me push back with "this isn't worth it" without it counting as disobedience.
```

I actually want to make that pushback a general rule - not pushing back for the sake of it, though, push back and give me the why ("Because you already have 5 things halfway built and you shouldn't start a 6th one."). Then it's still my call, and if I start the 6th one anyway, my fault.

And my favourite, because it's a bit ironic: several projects said the process is eating the product, and some of them counted these feedback rounds as part of it. Fair. Asking them how we work is still work for them. The quiet projects got louder too: "You left [redacted], and nobody told me." Same ask as round 1, just with the gloves off.

## Closing the loop, and doing 1-on-1s

All the feedback that I received felt entirely pertinent. I think maybe there were one or 2 items that felt like weren't entirely accurate, but even in those cases, they made perfect sense from the agent's point of view because they didn't have the full context and it was my fault for not providing it.
The first thing I did after this exercise was tell one of the projects that has been abandoned, why there was no more traction on it, what was the current status, and asking it what we should do next, considering that I might not have the time for it, at least in the coming period. I respected its decisions: we decided to put it on hold until mid january, and define some clear action items for after the holidays, some low effort but potentially impactful tasks.

For the rest of the projects, I will take a two-tiered approach.
The first tier will be to find the common issues and address those systemically. For the second tier I will be taking 1-on-1s with each project individually: I will tell each project that their feedback is saved and all of it will be acted on. Of course, that comes with the risk that I add more tasks on top of more tasks and they get forgotten as well.

To mitigate that, I will let each individual project tell me which issue they would like solved first, something that really bugs them, and I will get that solved today for them so that all of them feel like their feedback is being heard. Not only that, but I made the promise to myself to close the feedback loop with them. And after we solve some of their more systemic issues, I will be informing each of them that, “Hey, this has been taken into account. Here's what we did about it.” - this is in addition to the project-specific issues that I will fix together with them.

To me, this exercise has been very impactful, and I already feel like I have a better understanding of how to work better with my agents. And now all that's left is to put it in practice.

If you haven't run a Human Eval with your agents yet, I'd genuinely recommend trying it - the results might make both your work and theirs a lot smoother.
