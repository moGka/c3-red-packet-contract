const { expect } = require("chai");

describe("RedPacket Simple Test", function () {
  let redPacket;
  let creator, user1, user2;

  beforeEach(async function () {
    [creator, user1, user2] = await ethers.getSigners();
    
    const RedPacket = await ethers.getContractFactory("RedPacket");
    redPacket = await RedPacket.deploy();
    await redPacket.waitForDeployment();
  });

  it("Should create and claim red packet correctly", async function () {
    // 创建红包
    const amount = ethers.parseEther("1.0");
    const count = 3;
    
    await redPacket.connect(creator).createRedPacket(count, { value: amount });
    
    // 检查创建状态
    expect(await redPacket.redPacketExists()).to.be.true;
    expect(await redPacket.totalAmount()).to.equal(amount);
    expect(await redPacket.remainingCount()).to.equal(count);
    
    // 检查合约余额
    const contractBalance = await ethers.provider.getBalance(await redPacket.getAddress());
    console.log("合约余额:", ethers.formatEther(contractBalance));
    
    // 用户1抢红包
    const balanceBefore = await ethers.provider.getBalance(user1.address);
    console.log("抢红包前余额:", ethers.formatEther(balanceBefore));
    
    const tx = await redPacket.connect(user1).claimRedPacket();
    const receipt = await tx.wait();
    
    const balanceAfter = await ethers.provider.getBalance(user1.address);
    console.log("抢红包后余额:", ethers.formatEther(balanceAfter));
    
    // 检查领取记录
    const records = await redPacket.getClaimRecords();
    console.log("领取记录数量:", records.length);
    if (records.length > 0) {
      console.log("第一条记录金额:", ethers.formatEther(records[0].amount));
    }
    
    // 验证状态
    expect(await redPacket.hasUserClaimed(user1.address)).to.be.true;
    expect(await redPacket.remainingCount()).to.equal(count - 1);
  });
});