import {
  BaseError,
  ContractFunctionRevertedError,
  createPublicClient,
  createWalletClient,
  custom,
  http,
  HttpRequestError,
} from "viem";
import { foundry } from "viem/chains";

// The ABI lists the contract's functions. "forge build" writes this file.
import artifact from "../out/SimpleStorage.sol/SimpleStorage.json";

// "forge script" writes this file when it deploys the contract.
// import.meta.glob gives an empty object, not an error, if it isn't there yet.
const deployments = import.meta.glob(
  "../broadcast/DeploySimpleStorage.s.sol/31337/run-latest.json",
  { eager: true, import: "default" },
);
const address = Object.values(deployments)[0]?.transactions.find(
  (transaction) => transaction.contractName === "SimpleStorage",
)?.contractAddress;
const contract = { address, abi: artifact.abi };

// The public client reads from the blockchain. It needs no wallet.
const publicClient = createPublicClient({ chain: foundry, transport: http() });

// The wallet client asks MetaMask to sign. It is created when you connect.
let walletClient;

const element = (id) => document.getElementById(id);

function showStatus(message, isError = false) {
  element("status").textContent = message;
  element("status").classList.toggle("error", isError);
}

// Runs an action and shows any error on the page instead of hiding it.
async function run(action) {
  try {
    await action();
  } catch (error) {
    console.error(error);
    showStatus(explain(error), true);
  }
}

function explain(error) {
  if (error instanceof BaseError) {
    if (error.walk((e) => e instanceof HttpRequestError)) {
      return "Could not reach the local blockchain. Is Anvil running?";
    }
    const revert = error.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert?.data?.errorName === "NotOwner") {
      return "The contract rejected this: only the owner can store a number.";
    }
    return error.shortMessage;
  }
  return error.message;
}

async function readContract() {
  if (!address) {
    throw new Error('No contract found. Deploy it with "forge script", then reload.');
  }
  element("contract-address").textContent = address;

  const code = await publicClient.getCode({ address });
  if (!code) {
    throw new Error(
      "No contract at this address. If you restarted Anvil, deploy again.",
    );
  }

  const [owner, amount] = await Promise.all([
    publicClient.readContract({ ...contract, functionName: "owner" }),
    publicClient.readContract({ ...contract, functionName: "amount" }),
  ]);
  element("owner-address").textContent = owner;
  element("stored-amount").textContent = amount.toString();
}

async function connect() {
  if (!window.ethereum) {
    throw new Error("MetaMask was not found. Install it, then reload.");
  }

  // MetaMask opens a window asking which account to share with this page.
  const [account] = await window.ethereum.request({
    method: "eth_requestAccounts",
  });
  walletClient = createWalletClient({
    account,
    chain: foundry,
    transport: custom(window.ethereum),
  });

  // Move MetaMask to the local network, adding it the first time.
  if ((await walletClient.getChainId()) !== foundry.id) {
    try {
      await walletClient.switchChain({ id: foundry.id });
    } catch (error) {
      const userRejected = 4001;
      if (error.code === userRejected) throw error;
      await walletClient.addChain({ chain: foundry });
    }
  }

  element("account-address").textContent = account;
  element("store-button").disabled = false;
  showStatus("Connected.");
}

async function store() {
  const newAmount = BigInt(element("new-amount").value);

  // Try the call first, so mistakes show up before paying for a transaction.
  const { request } = await publicClient.simulateContract({
    ...contract,
    account: walletClient.account,
    functionName: "store",
    args: [newAmount],
  });

  showStatus("Confirm the transaction in MetaMask.");
  const hash = await walletClient.writeContract(request);

  showStatus(`Waiting for transaction ${hash}`);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") {
    throw new Error(`Transaction ${hash} failed.`);
  }

  await readContract();
  showStatus(`Stored in block ${receipt.blockNumber}, using ${receipt.gasUsed} gas.`);
}

element("read-button").addEventListener("click", () =>
  run(async () => {
    await readContract();
    showStatus("Read from the blockchain.");
  }),
);
element("connect-button").addEventListener("click", () => run(connect));
element("store-form").addEventListener("submit", (event) => {
  event.preventDefault();
  run(store);
});

// If the person changes account or network in MetaMask, start again.
window.ethereum?.on("accountsChanged", () => window.location.reload());
window.ethereum?.on("chainChanged", () => {
  if (walletClient) window.location.reload();
});

run(readContract);
