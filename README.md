# dMAT Practice Helper

A web app for practising the Core Module and the General Academic Module of the dMAT (the Digital Master Test used for master's admissions in Germany). It makes a new set of questions every day, times you like the real test, and shows a worked solution for every task afterwards.

This is an unofficial personal project. It isn't connected to or endorsed by g.a.s.t., and none of the questions are taken from its material.

## Use it online

https://hiteshpranav267.github.io/dmat-practice-helper/

Your attempts are saved in the browser you use, so each device has its own history, and clearing site data erases it.

## Run it locally

Running it yourself saves attempts as files in `data/` instead. You need Node.js 20 or newer. There is nothing to install.

```
git clone https://github.com/HiteshPranav267/dmat-practice-helper.git
cd dmat-practice-helper
npm start
```

Then open http://localhost:5178.

## Endless practice

Core Module tasks without a clock, for practising rather than testing yourself.

- Pick one kind of task or a mix, and the level you want to start at.
- Two right answers in a row move you up a level, a wrong one moves you down. In the mix, each kind of task has its own level.
- Hints get more concrete step by step but never give the final answer. An answer with a hint keeps your level where it is.
- The worked solution comes right after each answer.
- Your streak, best streak and open question are kept in the browser. They don't mix with the scores of the timed sets.

## On your phone

Open the link above, then choose "Add to Home screen" in the browser menu. The app gets its own icon and also works without a connection.

## Core Module

Three sections, each with 20 tasks in 25 minutes and no negative marking.

| Section | What you do | How you answer |
|---|---|---|
| Figure Sequences | Work out matrices 5 and 6 from the first four | One of 3 options for each, both must be right |
| Mathematical Equations | Find every letter (whole numbers 1 to 20) | Type the values, all must be right |
| Latin Squares | Find the letter at the question mark in a 5x5 grid | A to E |

Also:

- A new set for each date. The same date and difficulty always give the same questions, so you can compare with a friend or go back to a day you missed.
- Time per task, saved scores, and a table of the rule types you miss most.
- Flag a task, jump around inside a section, and resume if you close the tab (the clock keeps running).

## General Academic Module

You read a text and answer six or seven questions on it, each with four options. There is no single subject: the exam can use anything from maths and engineering to economics and history, and it tests whether you can apply what the text explains.

| Set | Texts | Questions | Time |
|---|---|---|---|
| Short | 3 | 20 | 30 min |
| Full module | 9 | 60 | 90 min |

The official material gives the 90 minutes, and the dMAT website says about 60 questions. The number of texts is an estimate based on the official samples, which have six to eight questions per text.

There are 117 texts with 7 to 9 questions each, all written for this app. 72 of them make up 24 different short sets and the other 45 make up 5 different full modules, so no text appears in two sets. The date decides which one you get, and the home page shows its number. After 24 days (short) or 5 days (full) the series starts again. The numbers in most calculations change with the date, but the texts and the other questions stay the same, so treat a second round as revision and not as a fresh score.

## Difficulty of the Core Module

Low, Medium and High follow the sample exercises in the official preparation material. Extreme (the default) is meant to be harder than those, because people who sat the first exam in September 2026 reported that it was tougher than the samples, especially the equations.

| Level | Figures | Equations | Latin squares |
|---|---|---|---|
| Low | 1 symbol | 2 letters | answer is direct |
| Medium | 3 symbols | 3 letters | 1 or 2 fields to fill first |
| High | 4 symbols, x+1 rules | 4 letters, chained | 3 or more fields |
| Extreme | 5 symbols, two identical | 5 letters, products and squares, no free value | 4 or more fields |

Progressive mixes the four in order within one section: tasks 1–4 are Low, 5–9 Medium, 10–15 High and 16–20 Extreme.

Extreme is a judgement call built on second-hand reports, not on any official statement about the exam.

## How questions are checked

Each Core Module generator is paired with a separate solver that only sees what you see. A question is thrown away unless the solver finds exactly one answer.

- Figure Sequences: every movement, rotation and colour rule that fits the four matrices must predict the same matrices 5 and 6, including every way of matching up identical symbols.
- Equations: a search over all values from 1 to 20 finds exactly one solution.
- Latin Squares: every way of completing the grid puts the same letter at the question mark, and it can be reached one forced field at a time.

- General Academic Module: every calculation with changing numbers is worked out a second time in the tests, mostly by counting, simulating or trying out values. Questions with fixed wording can't be checked like that, so please open an issue if one looks wrong.

```
npm test
```

The tests build 1,000 Extreme questions per section, plus 200 for each other level, and check them again with independent brute force. It takes about a minute.

## Choices where the official material says nothing

- A diagonal mover that hits an edge goes back along the same line.
- "Colour changes by x+1" is never generated, because no example shows how it works.
- You can move freely between tasks inside a section.

## Layout

```
server.js            serves the app and saves attempts to data/
public/app.js        screens and timer
public/endless.js    the untimed game, with its level rules in ladder.js
public/sw.js         keeps a copy of the app for offline use
public/render.js     draws matrices, equations and grids
public/score.js      marking and weak rule types
public/store.js      saves attempts: files locally, browser storage online
public/gen/          generators and solvers, one pair per Core section, and the Latin square explanations
public/gen/general/  texts and questions of the General Academic Module
tests/               validity and uniqueness tests
```
