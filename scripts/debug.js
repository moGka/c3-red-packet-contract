async function main() {
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // 本地部署地址
  
  console.log("=== 合约状态检查 ===");
  console.log("合约地址:", contractAddress);
  
  // 检查合约余额
  const contractBalance = await ethers.provider.getBalance(contractAddress);
  console.log("合约余额:", ethers.formatEther(contractBalance), "ETH");
  
  // 获取合约实例
  const RedPacket = await ethers.getContractFactory("RedPacket");
  const redPacket = RedPacket.attach(contractAddress);
  
  try {
    // 检查红包是否存在
    const exists = await redPacket.redPacketExists();
    console.log("红包是否存在:", exists);
    
    if (exists) {
      const creator = await redPacket.creator();
      const totalAmount = await redPacket.totalAmount();
      const remainingAmount = await redPacket.remainingAmount();
      const totalCount = await redPacket.totalCount();
      const remainingCount = await redPacket.remainingCount();
      
      console.log("创建者:", creator);
      console.log("总金额:", ethers.formatEther(totalAmount), "ETH");
      console.log("剩余金额:", ethers.formatEther(remainingAmount), "ETH");
      console.log("总数量:", totalCount.toString());
      console.log("剩余数量:", remainingCount.toString());
      
      // 检查当前用户状态
      const [user] = await ethers.getSigners();
      const hasClaimed = await redPacket.hasUserClaimed(user.address);
      console.log("当前用户地址:", user.address);
      console.log("是否已领取:", hasClaimed);
      
    } else {
      console.log("❌ 红包未创建！请先调用 createRedPacket");
    }
    
  } catch (error) {
    console.error("❌ 检查失败:", error.message);
    if (error.data) {
      console.error("错误数据:", error.data);
    }
  }
}

main().catch(console.error);