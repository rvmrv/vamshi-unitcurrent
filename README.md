# UnitCurrent · Token flow analytics

[Live app](https://vamshi-unitcurrent.vercel.app) · [M.R. Vamshi](https://github.com/rvmrv)

Explore live ERC-20 events, move sample units and reconcile the ledger with contract balances.

## How it works

[Contract](projects/flow-scope/StudioToken.sol) · [Tests](tests/contract.test.mjs) · [Interface](web/ui.mjs)

The build compiles Solidity 0.8.39 for Cancun. EthereumJS VM executes the bytecode in a fresh browser session. Ethers v6 encodes calls and decodes events and reverts. The activity panel reports execution gas, excluding network fees.

## Run locally

With Node 24, npm and Python 3 installed, run

    npm ci
    npm test
    python -m http.server 8080 --directory dist --bind 127.0.0.1

Open http://127.0.0.1:8080. Tests rebuild the client. Deploy dist as a static site with the supplied security headers.

## Scope

Only local token events are indexed. Amounts have no cash value. Roles are simulated, with no wallet or external network. State clears on reload. Use sample data only. Independent AI-assisted portfolio work without a third-party audit. Do not use for real funds or protected records.
