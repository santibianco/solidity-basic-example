// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {SimpleStorage} from "../src/SimpleStorage.sol";

contract SimpleStorageTest is Test {
    SimpleStorage internal simpleStorage;
    address internal stranger = makeAddr("stranger");

    // Runs before every test, so each one starts with a new contract.
    // This test contract deploys it, which makes this contract the owner.
    function setUp() public {
        simpleStorage = new SimpleStorage();
    }

    function test_DeployerIsOwner() public view {
        assertEq(simpleStorage.owner(), address(this));
    }

    function test_StartsAtZero() public view {
        assertEq(simpleStorage.amount(), 0);
    }

    function test_OwnerCanStore() public {
        simpleStorage.store(42);

        assertEq(simpleStorage.amount(), 42);
    }

    // A fuzz test: Foundry runs it many times with different random numbers.
    function testFuzz_OwnerCanStoreAnyNumber(uint256 newAmount) public {
        simpleStorage.store(newAmount);

        assertEq(simpleStorage.amount(), newAmount);
    }

    function test_StoreEmitsEvent() public {
        // Say which event we expect, then make the call that should emit it.
        vm.expectEmit(address(simpleStorage));
        emit SimpleStorage.AmountChanged(42);

        simpleStorage.store(42);
    }

    function test_RevertWhen_CallerIsNotOwner() public {
        // vm.prank makes the next call come from another account.
        vm.prank(stranger);
        vm.expectRevert(abi.encodeWithSelector(SimpleStorage.NotOwner.selector, stranger));
        simpleStorage.store(42);
    }
}
