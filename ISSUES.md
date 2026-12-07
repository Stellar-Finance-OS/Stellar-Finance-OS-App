# Done

Completed work for finance-os-app, newest first within each section. Open work is in [`BACKLOG.md`](./BACKLOG.md).

## Build order 1–13

All run end to end against the mock API. See the README's [Build order](./README.md#build-order) for the full plan.

| #   | Task                                                                                   | Done when                                      | Notes                                       |
| --- | -------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------- |
| 13  | Playwright E2E for invoice-to-paid and request-to-settled                              | Green in CI                                    | #2 / PR #12                                 |
| 12  | Settings: members, roles, treasury accounts, approval policies                         | Role changes reflect in UI                     |                                             |
| 11  | Exports page                                                                           | CSV downloads                                  |                                             |
| 10  | Dashboard widgets + reports charts                                                     | Numbers match API                              |                                             |
| 9   | Transactions page + manual match drawer                                                | Unmatched payment can be linked to an invoice  |                                             |
| 8   | Sign & submit outgoing payment                                                         | Settled status shown after indexer picks it up | Mock indexer only                           |
| 7   | Vendors + payment requests + approval inbox                                            | Request → 2 approvals → approved               |                                             |
| 6   | Pay app (`/i/:token`) with wallet pay + QR + status polling                            | Testnet payment flips invoice to Paid          | UI done; real "Paid" needs backend indexer  |
| 5   | Clients + invoices (list, editor, detail with payment reference)                       | Create & send invoice end-to-end               |                                             |
| 4   | `packages/wallet` (connect, network check, sign)                                       | Freighter signs a testnet tx                   | Code and tests; real Freighter not verified |
| 3   | App shell: auth pages, sidebar layout, org switcher, route guards                      | Login → dashboard with mocks                   |                                             |
| 2   | `packages/api-client` generation + MSW mocks                                           | Typed hooks return mock data                   |                                             |
| 1   | Scaffold monorepo: pnpm, turbo, Vite apps, Tailwind preset, shadcn/ui in `packages/ui` | Both apps run with a shared Button             |                                             |
