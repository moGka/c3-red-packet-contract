import hre from "hardhat";

async function main() {
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // 替换为您的合约地址
  
  const RedPacket = await hre.ethers.getContractFactory("RedPacket");
  const redPacket = RedPacket.attach(contractAddress);

  console.log("=== 合约状态检查 ===");
  
  try {
    const exists = await redPacket.redPacketExists();
    console.log("红包是否存在:", exists);
    
    if (exists) {
      const info = await redPacket.getRedPacketInfo();
      console.log("创建者:", info[0]);
      console.log("总金额:", hre.ethers.formatEther(info[1]), "ETH");
      console.log("剩余金额:", hre.ethers.formatEther(info[2]), "ETH");
      console.log("总数量:", info[3].toString());
      console.log("剩余数量:", info[4].toString());
      
      const contractBalance = await hre.ethers.provider.getBalance(contractAddress);
      console.log("合约实际余额:", hre.ethers.formatEther(contractBalance), "ETH");
      
      const [user] = await hre.ethers.getSigners();
      const hasClaimed = await redPacket.hasUserClaimed(user.address);
      console.log("当前用户是否已领取:", hasClaimed);
    } else {
      console.log("❌ 红包未创建！");
    }
    
  } catch (error) {
    console.error("检查失败:", error.message);
  }
}

main().catch(console.error);