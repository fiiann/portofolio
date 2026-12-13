---
layout: ../../layouts/post.astro
title: Writing less code that’s easier to read
description: How I decide which parts of a function can go.
dateFormatted: July 27, 2023
technical: true
---

![A desk set up for coding](/assets/images/posts/workspace.jpg)

A short function can take a long time to understand. One dense expression can hide three decisions, especially if it handles loading, empty, and error states at once.

## Name each decision

Take a screen that displays a list of expenses. I’d handle loading first, then errors, then an empty result. Once those cases are out of the way, the last part of the function has one job. It draws the list.

![Sketching the paths through a function](/assets/images/posts/flowchart.jpg)

## Remove the things the reader has to remember

If two branches repeat the same calculation, give it a name. If a flag always has the same value, check its callers and see whether you can remove it. Leave a little space between unrelated steps.

Sometimes that adds a few lines. The test I like is whether I can come back a week later and find the empty state without tracing every other path.
