// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title SimpleStorage
/// @notice Stores one number on the blockchain. Anyone can read it, but only
/// the account that deployed the contract can change it.
contract SimpleStorage {
    /// @notice The account that deployed the contract.
    /// `immutable` means it is set once, in the constructor, and never changes.
    address public immutable owner;

    /// @notice The stored number.
    /// `public` makes Solidity create a function, amount(), that reads it.
    uint256 public amount;

    /// @notice Written to the transaction log every time the number changes.
    event AmountChanged(uint256 newAmount);

    /// @notice Returned when an account other than the owner calls store().
    error NotOwner(address caller);

    constructor() {
        // msg.sender is the account that sent the current transaction.
        owner = msg.sender;
    }

    /// @notice Replaces the stored number. This changes the blockchain, so it
    /// needs a transaction and costs gas.
    function store(uint256 newAmount) external {
        // If the condition is false, the transaction reverts: nothing is saved.
        require(msg.sender == owner, NotOwner(msg.sender));

        amount = newAmount;
        emit AmountChanged(newAmount);
    }
}
