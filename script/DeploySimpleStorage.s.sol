// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {SimpleStorage} from "../src/SimpleStorage.sol";

contract DeploySimpleStorage is Script {
    function run() external returns (SimpleStorage simpleStorage) {
        // Everything between these two lines is sent as a real transaction.
        vm.startBroadcast();
        simpleStorage = new SimpleStorage();
        vm.stopBroadcast();
    }
}
