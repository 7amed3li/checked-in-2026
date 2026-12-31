Title: 2026, checked in: I archived the year I graduated, shipped, and started over
Tags: devchallenge, newyearchallenge, webdev, react
Cover: https://raw.githubusercontent.com/7amed3li/checked-in-2026/main/assets/cover.png

*This is a submission for the [DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30)*

## What I Built

2026 was the year my life changed shape. I graduated in Computer Engineering in Tokat, Türkiye, on 26 June. I moved to Istanbul. And in between, I shipped systems that real people used every day.

So I built **Checked In**, an interactive archive of my 2026. The name comes from the system that defined my year: a QR attendance platform I built as the primary developer in a three-engineer team at Tokat Gaziosmanpaşa University, which reached 1,713 active users.

The archive has nine entries. Some are wins: response latency cut from 94.91ms to 1.53ms, 313 tests, 16 merged pull requests to NodeSecure, a restaurant site in 11 languages, a medical tourism platform in 5 languages covering 33 contracted healthcare facilities in Türkiye. Some are not wins at all. The last entry is the job search I am still in, looking for my first proper engineering role in a new city. An archive that only keeps the good parts is just a portfolio with better lighting, so the unfinished part stays in.

You can explore it three ways:

- Filter by category: Shipped, Open source, Client work, Learned
- Search the full text of the year
- Scrub a month slider to replay 2026 as it stood at that point. Slide back to June and December disappears. That is how the year actually felt from inside it.

The greeting switches between English, Turkish, and Arabic, because those are the three languages my year was lived in. Arabic is my native language, Turkish is my working language, and English is the one I am still building, which is also why this post exists.

## Demo

Live archive: https://7amed3li.github.io/checked-in-2026/

![Checked In, my 2026 archive](https://raw.githubusercontent.com/7amed3li/checked-in-2026/main/assets/cover.png)

## Code

https://github.com/7amed3li/checked-in-2026

## How I Built It

React and Vite, no backend, flat solid colors, deployed on GitHub Pages. The interesting decisions were about honesty, not rendering.

**The numbers are guarded by tests.** Every figure in the archive is exact and documented, and the test suite fails if a future edit rounds one up. I have a banned phrase in my own materials: the inflated version of my user count. 1,713 is the number. The tests make sure it stays the number.

**Live panels, honest empty states.** Two panels read the public GitHub and DEV APIs in your browser, so the archive keeps counting after publish day. If an API is down, the panel says so instead of showing a cached number dressed up as live. I learned that lesson in December, tracing an agent that reported zero errors while two languages showed stale prices. A green dashboard is a claim, not evidence.

**A sealed time capsule.** The whole archive is one JSON document. The page computes its SHA-256 fingerprint in your browser from the exact data on screen, and you can download the JSON and check it yourself. Change one number and the fingerprint changes. Future me does not get to quietly edit 2026.

That last idea is also where the build fought back. I wanted to anchor the fingerprint on Solana devnet as a memo transaction, so the timestamp would live somewhere I cannot edit at all. The anchor script is in the repo and the page can verify a memo against its own hash with a single JSON-RPC call. But on publish day the public devnet RPC faucet was closed, returning HTTP 410, and the fallback faucets did not fund the throwaway wallet in time. So the capsule is sealed locally for now, the script is ready, and I am not claiming a prize category I did not actually complete. The archive is about exact claims. That rule applies to the archive itself.

Disclosure: I used AI assistance for parts of the coding and writing. The facts, the numbers, and the year are mine, and every figure was checked against my own records before publishing.
