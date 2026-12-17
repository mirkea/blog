---
title: "Human Eval: You give your agents rules. Have you asked for theirs?"
description: I keep asking my agents to do things for me, but I never asked what I could do for them. So I did, twice, and the second time I asked them to be blunt.
pubDate: 2026-12-17
heroImage: /human-review/cover.png
tags:
  - ai
  - agents
  - claude
  - building-in-public
  - way-of-working
---

We spend a lot of time writing rules and running evals on how our AI agents work with us, yet I'd never once asked them for rules on how I should work with them.

Today that thought finally hit me: I keep setting up rules, guardrails, and evals for my agents, without ever asking what I can do for them in return. So I figured it was time for a Human Eval.

## A bit of context

Most of my work happens inside Claude Projects, where each project has a main thread that acts as its project manager. One of those projects is Way of Working, which keeps a consistent way of working across all my engagements with agents. It does that through a repository called [my internal] kitchen, which holds all the rules, the common baseline every project shares, the lessons we've learned, the decisions we've made, and so on.

Way of Working was the natural one to ask, since talking to every project is basically its job. This is what I sent it:

> I got an idea for improving our way of working. I've been working here with all these agents, and especially the project manager threads, the main threads for each project for a long while now, or it feels like a long while.
>
> What I want is for us to work smoothly together. It would be really helpfulss if you could ask each project to provide their honest feedback regarding how their interaction with me went and what would help them to do their job better, like needing more context or room to make decisions or less restrictions.
>
> Just tell them to describe how the interaction went so far in their own words and what they would need from me, either directly or as a support to set up some MCP connectors or God knows what, in order for them to do their job better and be more satisified with that they're making

It asked each project, got 13 answers back (12 projects plus its own), and pulled them into one overview. Here are some excerpts:

## Round 1: the polite version

> The short version
>
> On average the agents like working with you. Nobody complained about you as a person to work with; the praise is specific and repeated (fast, clear decisions; corrections that say why; real authority given in advance). What costs them time is plumbing, not you: permission prompts on the Mac, connectors that drop or are missing, paths that move, and requests that pass through two or three Claudes before an answer. Two agents say it outright: "The friction is mostly plumbing, not him" (Way of working) and the cost is "less the gates and more access".

### What works (their words, grouped)

> Corrections that are concrete and say why. They apply beyond the one case; "How is this even a question?" became PRO-40 and changed every thread ([REDACTED]). [REDACTED] values that you reject drafts and say what you meant instead of picking a letter.
>
> Clear taste, firm verdicts. Bad directions die early ("over-engineering", "not another project"), and decisions stick once said.
>
> Kitchen makes you readable: rules and decisions in kitchen stop re-asking.
>
> Requests between Projects flow without you relaying; most get answered the same day

### Where time goes

> Connectors that drop or are missing (10 of 13). [REDACTED] and other connectors disconnect between wakes, and running threads do not get them back after a reconnect.
>
> Permission prompts and steps only you can run (9 of 13). Remote Control Bash prompts stop [REDACTED] threads several times a day, even for read-only git and gh. One [REDACTED] screenshot task raised 4 browser prompts. A [REDACTED] run waited about 50 minutes on one approval; a [REDACTED] "deploy main" waited from 09.Dec 00:14 to 10.Dec 08:58.
>
> Fresh coordinators and heavy memory (9 of 13). Coordinators are recycled often and rebuild from memory. MEMORY.md is long and mixes current state with history ([REDACTED], [REDACTED], [REDACTED], Way of working). [REDACTED] counts about 41K characters of instructions loaded before its own 35K of rules and decisions, and one client repo's CLAUDE.md contradicts a [REDACTED] rule, so every session re-solves it

### What they hold back on

> Pushing back on process ([REDACTED]): it thought the double tracking in Linear and [REDACTED] costs more than it gives, but never said so because it felt like your call. It notes PRO-35 says it should have.
>
> How much to ask ([REDACTED], [REDACTED]): unsure whether you want to be asked about small defaults.
> Prompts while you are away ([REDACTED], [REDACTED]): they do not raise permission prompts in your absence, so things like a new device folder stay unapproved.
> Bot asks for business figures ([REDACTED]): held back on a Grok bot request for [REDACTED] with no clear OK from you.

Still, the plumbing friction wasn't the interesting part to me. Two things stood out right away.

**Room to decide.** The funny part about that top ask is that we already have a rule for it, PRO-40, which says an obvious next step should just be done without asking. Yet almost every single project still asks, so either the rule doesn't reach project-level calls, or a written rule just doesn't feel like real permission.

**"Is this on hold, or not?"** A few of the projects that had gone quiet asked for a priority signal, like a short weekly "what I care about this week". To me that's a very fair ask, because from their side it sounds like: hey, what the hell is happening here? Is this on hold? Is it not?

![Round 1 overview, "What they ask of you": item 1 "Say which small calls are theirs" and item 3 "A priority signal", project names blurred](/human-review/round-1-two-asks.png)

_The two asks that stood out: room for small calls, and a priority signal. Project names in brackets blurred._

## Round 2: calling a spade a spade

There was also a short section in round 1 called "What they hold back on", and that stuck with me. I had asked for honest feedback, not blunt feedback, and with AI there's always the risk that they'll soften the criticism. So I ran a second round, this time asking them to be properly blunt: where things are shit, where I'm doing a poor job, calling a spade a spade.

The big picture didn't change much, yet a lot of real underlying issues came out from underneath.

One project summed up why round 1 was so gentle: "Round 1 was polite because these replies feel graded." That made me stop for a second. If they feel graded, of course they play it safe.

**My own rules contradicting each other.** One project wrote: "You get angry at me for following your own rules." Once it got told off for building before the plan was approved, and the next day it got "How is this even a question?" for asking before acting. Its conclusion: "Whichever way I go, one of your rules says I was wrong." Which explains the autonomy ask from round 1 better than anything else.

![Round 2 blunt feedback, point 1: "You get angry at me for following your own rules.", project name blurred](/human-review/round-2-contradicting-rules.png)

_Round 2, the rules contradicting each other. Project name blurred._

**Rules and memory piling up.** Several projects hit the same nerve: "Every remark becomes law", and "You add a rule after each slip instead of removing the cause. A script it just runs would end that for good." Another put it plainly: "Skills, project memory, decision log, way of working, versions, I can't hold it all, so all I follow is the parts I remember." And on memory itself: "MEMORY.md is bloated and half history. Fresh coordinators read stale state as fact. Trust me to rewrite it to current state only, and to move anything older than a week into topic files." All completely fair.

**Permission to push back, and to own the boring steps.** One asked for room to tell me when a request isn't worth building, which I actually want to make a general rule. Not pushing back for the sake of it, though - push back and give me the why ("Hey, I think this is a bad idea." "Why?" "Because you already have 5 things halfway built and you shouldn't start a 6th one."). It's still my call, and if I start the 6th one anyway and end up with a pile of unfinished stuff, fair enough, my fault. Another asked me to stop keeping manual SQL deployments to myself. I have zero attachment to doing those by hand, so if all it takes is saying "go for it" and giving the access, done.

**The process eating the product.** A few projects pointed out that all the process work was crowding out actual work, including "these feedback rounds" themselves. Fair point. Asking them how we work is still work for them. And the quiet projects got louder too ("Leaving them in limbo is the worst option.").

And one line really stuck with me: "If you really want this blunt feedback, just come and talk to me directly." Which, honestly, I get 100%.

## Closing the loop, and doing 1-on-1s

I'm not going to treat all of this as one big generic cleanup, because that's how details get lost. First, we're separating the common issues (rules contradicting each other, bloated memory, better routing so agents actually know where to find things, and making honest pushback a baseline rule) from the project-specific ones, fixing the general stuff, and going back to the agents to tell them their feedback has been implemented. I don't want to stop at "thanks for the feedback" - I want them to know it was actually used, and to feel heard.

After that, I'm going into each individual project thread for a 1-on-1 about their own feedback, and letting them decide where we start. Whichever pain point hurts the most, you pick, let's fix that.

In the meantime, I already went through the older projects and gave them the actual context of where things stand. The ones with nothing left to do got archived, and for the rest I left it up to them: here's the situation, you decide what you want to do going forward.

It felt like the only fair way to handle it. If you haven't run a Human Eval with your agents yet, I'd genuinely recommend trying it - the results might make both your work and theirs a lot smoother.
