# VLSM Calculator

Plan IPv4 subnets with Variable Length Subnet Masking. Enter a network and the
number of hosts each subnet needs; the calculator allocates the blocks from the
largest to the smallest and shows the result as you type.

**Live:** <https://isyll.github.io/vlsmcalculator/>

## Features

- Live results, no submit button
- Network, mask, usable range, broadcast and wildcard for every subnet
- Address map showing where each subnet sits in the parent network
- Usage stats: hosts requested, space allocated, efficiency, next free address
- Unallocated space listed as CIDR blocks, ready for future subnets
- Clear errors when the network is too small, with a one-click larger network
- Optional overflow into the next network
- Paste a list of subnets (`Sales 120`, one per line) instead of typing them
- Copy the table for a spreadsheet, download it as CSV, or print it
- Shareable links: the current plan is kept in the URL
- Light and dark themes
- Paste `10.0.0.0/16` in the address field to fill the prefix too

Everything runs in the browser. Nothing is sent anywhere.

## How it works

Each subnet needs its hosts plus two addresses (network and broadcast), rounded
up to the next power of two. Subnets are sorted by size and placed one after the
other, each aligned on its own block boundary, which keeps the plan valid and
leaves the remaining space in large contiguous blocks.

For example, `192.168.1.0/24` with 50, 20 and 10 hosts gives:

| Subnet | Hosts | Network           | Usable range                 |
| ------ | ----- | ----------------- | ---------------------------- |
| LAN_A  | 50    | `192.168.1.0/26`  | 192.168.1.1 – 192.168.1.62   |
| LAN_B  | 20    | `192.168.1.64/27` | 192.168.1.65 – 192.168.1.94  |
| LAN_C  | 10    | `192.168.1.96/28` | 192.168.1.97 – 192.168.1.110 |

## Development

Requires Node.js and pnpm.

```bash
pnpm install
pnpm dev       # start the dev server
pnpm build     # type-check and build to dist/
pnpm lint
pnpm deploy    # build and publish dist/ to GitHub Pages
```

Built with React, TypeScript, Vite, Tailwind CSS, React Hook Form and Zod.
