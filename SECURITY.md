# Security policy

Stellar Finance OS moves real money for real businesses once it reaches mainnet. Please report security problems
privately so they can be fixed before anyone is harmed.

## Supported versions

The project is pre-release and runs on **Stellar testnet only**. Only the latest commit on `main` is supported; fixes are
not backported.

## Reporting a vulnerability

**Do not open a public issue, discussion or pull request for a security problem.**

Report it through GitHub's private vulnerability reporting:
[**Report a vulnerability**](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/security/advisories/new)
(repo → _Security_ tab → _Report a vulnerability_).

Please include:

- what the problem is and which part of the app it affects (`apps/dashboard`, `apps/pay`, `packages/wallet`, …)
- steps to reproduce, ideally against the mock API (`pnpm dev`) or testnet
- the impact you think it has
- any suggested fix

If the problem is in the backend or the Soroban contracts, report it to
[finance-os-api](https://github.com/Stellar-Finance-OS/finance-os-api) or
[Stellar-Finance-OS-Contracts](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-Contracts) instead. If you are
not sure which repo it belongs to, report it here and we will move it.

## What to expect

- Acknowledgement within **3 working days**.
- An assessment and a plan (or a reason we don't consider it a vulnerability) within **10 working days**.
- Credit in the advisory once a fix ships, unless you prefer to stay anonymous.

## Scope

Especially interesting for this repo:

- anything that makes the app **request, store, log or transmit a Stellar secret key or seed phrase** — the app must
  never handle one (see [`AGENTS.md`](./AGENTS.md))
- a transaction summary shown to the user that **does not match the XDR the wallet is asked to sign** (destination,
  amount, asset, memo, source account)
- signing on the **wrong network**, or with an account other than the expected treasury signer, without being blocked
- a pay page (`/i/:publicToken`) that can be made to show a **different payee address or memo** than the backend issued
- leaking one organization's data to another (e.g. through the `X-Org-Id` header or the query cache after an org switch)
- XSS, open redirects or token leakage through `localStorage`, URLs or third-party requests
- the dev-only mock API or e2e flags (`VITE_ENABLE_MOCKS`, `VITE_E2E`) being active in a production build

Out of scope:

- permissions that are only enforced in the UI — role-based UI is UX only; the **backend** enforces permissions, so report
  missing server-side checks to finance-os-api
- the in-memory mock API itself, test fixtures and the unfunded testnet addresses they use
- vulnerabilities in wallets (Freighter, xBull, Lobstr, …) or third-party services — report those to their maintainers
- findings that need a compromised device, browser extension or malicious wallet already installed
- missing hardening headers with no demonstrated impact

## Safe harbour

We will not take action against good-faith research that stays on testnet, uses your own accounts and test data,
avoids degrading the service for others, and gives us reasonable time to fix the problem before disclosure.
