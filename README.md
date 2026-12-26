# Solidity basic example

A first smart contract, for students starting out in web3. The project has three small parts:

- **A contract** that stores one number on a blockchain.
- **Tests** that check the contract does what it should.
- **A web page** that reads and changes the number through MetaMask.

It uses [Foundry](https://www.getfoundry.sh/), the framework most Solidity developers [work with today](https://www.soliditylang.org/blog/2026/04/15/solidity-developer-survey-2025-results/). Everything runs on your own computer, with no real money.

> **For learning only.** This contract has not been audited. Do not use it with real funds.

## Before you start

Install these:

1. [Git](https://git-scm.com/)
2. [Foundry](https://www.getfoundry.sh/introduction/installation). The page has separate steps for Windows, macOS and Linux.
3. [Node.js](https://nodejs.org/) 22.12 or later, for the web page
4. [MetaMask](https://metamask.io/), in a **separate browser profile** you use only for development

Check that the tools work:

```
forge --version
node --version
```

## 1. Get the code

```
git clone --recurse-submodules https://github.com/santibianco/solidity-basic-example.git
cd solidity-basic-example
```

`--recurse-submodules` also downloads `forge-std`, the library the tests use.

## 2. Compile and test the contract

Open [src/SimpleStorage.sol](src/SimpleStorage.sol) and read it. It is short, and the comments explain each part. Then run:

```
forge build
forge test
```

You should see `6 passed; 0 failed`. The tests are in [test/SimpleStorage.t.sol](test/SimpleStorage.t.sol), and they are written in Solidity too.

## 3. Start a local blockchain

```
anvil
```

Anvil is Foundry's local blockchain. It prints ten test accounts with 10,000 fake ETH each, and their private keys. **Leave it running** and open a second terminal for the next step.

> **These private keys are public.** Everyone who uses Anvil gets the same ones. Never send real funds to these accounts.

## 4. Deploy the contract

In the second terminal, from the project folder:

```
forge script script/DeploySimpleStorage.s.sol --rpc-url http://127.0.0.1:8545 --broadcast --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

That is the private key of Anvil's first account, which becomes the contract's owner. You should see `ONCHAIN EXECUTION COMPLETE & SUCCESSFUL` and the contract's address.

You can talk to the contract from the terminal with `cast`. Replace `ADDRESS` with yours:

```
cast call ADDRESS "amount()(uint256)" --rpc-url http://127.0.0.1:8545
```

It prints `0`, because nothing has been stored yet.

## 5. Open the web page

```
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The page already shows the stored number, because reading needs no wallet.

To change it:

1. In MetaMask, import an account using the private key from step 4.
2. On the page, click **Connect MetaMask**. Choose that account and approve the local network.
3. Type a number, click **Store** and confirm in MetaMask.

The stored number changes once the transaction is in a block. All the code is in [frontend/main.js](frontend/main.js).

## If something goes wrong

| Problem | What to do |
| --- | --- |
| `forge` is not recognized | Close the terminal and open a new one. If it still fails, repeat the Foundry installation. |
| `forge-std` was not found | Run `git submodule update --init`. |
| The page cannot reach the local blockchain | Start `anvil` again, then deploy again. |
| The page finds no contract at this address | Anvil forgets everything when it stops. Repeat step 4. |
| The page says only the owner can store a number | Switch MetaMask to the account you imported in step 5. |
| MetaMask shows a nonce error, or a transaction never finishes | You restarted Anvil, but MetaMask remembers the old one. In MetaMask, open **Settings > Developer tools** and click [**Delete activity and nonce data**](https://support.metamask.com/configure/accounts/how-to-clear-your-account-activity-reset-account). |

## Exercises

1. Add an `increment()` function that adds one to the number. Write its test first.
2. Let anyone store a number, and save the address of the last account that did. Which tests need to change?
3. Add a `transferOwnership` function. What should happen if the new owner is the zero address?
4. Show a list of past changes on the page, using the `AmountChanged` event.

## Project structure

```
src/        The contract
test/       Its tests
script/     The deployment script
lib/        Solidity libraries (forge-std)
frontend/   The web page (Vite and viem, no framework)
```

Foundry creates `out/` (compiled contracts), `cache/` and `broadcast/` (deployment records).

## Where to go next

- [Foundry documentation](https://www.getfoundry.sh/): everything `forge`, `cast` and `anvil` can do
- [Solidity documentation](https://docs.soliditylang.org/): the language reference
- [Speedrun Ethereum](https://speedrunethereum.com/learn-solidity): free guided challenges, from NFTs to lending
- [Cyfrin Updraft](https://updraft.cyfrin.io/): courses on Solidity and Foundry
- [Scaffold-ETH 2](https://docs.scaffoldeth.io/): a starting point for larger apps with React
- [Hardhat](https://hardhat.org/): the other widely used framework, based on TypeScript

To deploy to a public test network, read Foundry's guides to [deploying contracts](https://www.getfoundry.sh/guides/deploying-contracts) and [managing keys](https://www.getfoundry.sh/guides/best-practices/key-management). Use a new account, and never put its private key in a command or a file.

The original 2019 version, built with Truffle, Ganache and web3.js, is still in the [project history](https://github.com/santibianco/solidity-basic-example/tree/623b4877fd6b9e249ed9f49295171e7d5e7fde53).

## Author

**Santiago Bianco**: [GitHub](https://github.com/santibianco), [LinkedIn](https://www.linkedin.com/in/santiago-bianco)

## License

[MIT](LICENSE)
