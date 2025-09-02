import { expect } from "chai";

describe("RedPacket Debug Test", function () {
  it("Should work correctly", async function () {
    const [creator, user1] = await ethers.getSigners();
    
    const RedPacket = await ethers.getContractFactory("RedPacket");
    const redPacket = await RedPacket.deploy();
    
    console.log("=== 创建红包 ===");
    const amount = ethers.parseEther("1.0");
    await redPacket.connect(creator).createRedPacket(3, { value: amount });
    
    const contractBalance = await ethers.provider.getBalance(await redPacket.getAddress());
    console.log("合约余额:", ethers.formatEther(contractBalance));
    console.log("剩余金额:", ethers.formatEther(await redPacket.remainingAmount()));
    
    console.log("=== 抢红包 ===");
    const balanceBefore = await ethers.provider.getBalance(user1.address);
    
    await redPacket.connect(user1).claimRedPacket();
    
    const balanceAfter = await ethers.provider.getBalance(user1.address);
    const records = await redPacket.getClaimRecords();
    
    console.log("抢红包前余额:", ethers.formatEther(balanceBefore));
    console.log("抢红包后余额:", ethers.formatEther(balanceAfter)); 
    console.log("记录数量:", records.length.toString());
    if (records.length > 0) {
      console.log("领取金额:", ethers.formatEther(records[0].amount));
    }
  });
});