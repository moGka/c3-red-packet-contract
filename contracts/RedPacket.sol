// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

contract RedPacket {
  // 红包创建者
  address public creator; // 红包的创建者
  uint256 public totalAmount; // 红包总金额
  uint256 public remainingAmount; // 红包剩余金额
  uint256 public totalCount; // 红包总数
  uint256 public remainingCount; // 红包剩余量
  uint256 public createTime; // 时间戳

  bool public redPacketExists; // 红包是否创建

  struct ClaimRecord {
    address claimer; // 领取人
    uint256 amount; // 领取金额
    uint256 timestamp; // 时间戳
  }

  // 抢红包记录
  ClaimRecord[] public claimRecords;

  // 记录用户是否抢过钱包
  mapping(address => bool) hasClaimed;

  // 红包创建事件
  event RedPacketCreated(
    address indexed creator,
    uint256 totalAmount,
    uint256 totalCount
  );

  // 抢红包记录
  event RedPacketClaimed(
    address indexed claimer,
    uint256 amount,
    uint256 remainingCount
  );

  constructor() {
  }

  //创建红包
  function createRedPacket(uint256 _count) external payable {
    require(msg.value > 0, "The red packet amount must be greater than 0");
    require(_count > 0, "The number of claim must be greater than 0");

    creator = msg.sender; // 红包的创建者
    totalAmount = msg.value; // 红包总金额
    remainingAmount = msg.value; // 红包剩余金额
    totalCount = _count; // 红包总数
    remainingCount = _count; // 红包剩余量
    createTime = block.timestamp; // 时间戳

    redPacketExists = true;

    emit RedPacketCreated(
      msg.sender,
      msg.value,
      _count
    );
  }

  // 抢红包
  function claimRedPacket() external {
    require(!hasClaimed[msg.sender], "You have already grabbed the red packet.");

    uint256 claimAmount = _calculateClaimAmount();

    remainingAmount -= claimAmount;
    remainingCount--;

    hasClaimed[msg.sender] = true;

    claimRecords.push(ClaimRecord({
      claimer: msg.sender,
      amount: claimAmount,
      timestamp: block.timestamp
    }));

    emit RedPacketClaimed(
      msg.sender,
      claimAmount,
      remainingCount
    );

    (bool success, ) = payable(msg.sender).call{value: claimAmount}("");
    require(success, "Transfer failed");
  }

  // 生成一个红包的随机数
  function _calculateClaimAmount() internal view returns(uint256) {
    if (remainingCount == 1) {
      return remainingAmount;
    }
    uint256 seed = uint256(
      keccak256(
        abi.encodePacked(
          block.timestamp,
          msg.sender,
          block.prevrandao
          ,
          remainingCount
        )
      )
    );

    uint256 maxAmount = remainingAmount * 2 / remainingCount;
    if (maxAmount > remainingAmount) {
      maxAmount = remainingAmount;
    }

    uint256 claimAmount = (seed % maxAmount) + 1;
    if (claimAmount > remainingAmount) {
      claimAmount = remainingAmount;
    }
    
    return claimAmount;
  }

  function getRedPacketInfo() external view returns (
    address _creator,
    uint256 _totalAmount,
    uint256 _remainingAmount,
    uint256 _totalCount,
    uint256 _remainingCount,
    uint256 _createTime
  ) {

    return (
      creator,
      totalAmount,
      remainingAmount,
      totalCount,
      remainingCount,
      createTime
    );
  }

  function getRedPacketRemainingCount() external view returns (uint256) {
    require(redPacketExists, "Red packet not created");
    return remainingCount;
  }

  function getRedPacketBalance() external view returns (uint256) {
    require(redPacketExists, "Red packet not created");
    return remainingAmount;
  }

  function getClaimRecords() external view returns (ClaimRecord[] memory)  {
    require(redPacketExists, "Red packet not created");
    return claimRecords;
  }

  function hasUserClaimed(address _user) external view returns (bool) {
    require(redPacketExists, "Red packet not created");
    return hasClaimed[_user];
  }
}
