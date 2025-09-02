import { ethers } from "hardhat";

async function main() {
  console.log("开始部署RedPacket合约...");

  const [deployer] = await ethers.getSigners();
  console.log("部署账户:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("账户余额:", ethers.formatEther(balance), "ETH");

  const RedPacket = await ethers.getContractFactory("RedPacket");
  const redPacket = await RedPacket.deploy();

  await redPacket.waitForDeployment();
  
  const contractAddress = await redPacket.getAddress();
  console.log("RedPacket合约部署成功!");
  console.log("合约地址:", contractAddress);
  console.log("部署交易哈希:", redPacket.deploymentTransaction()?.hash);

  const networkInfo = await ethers.provider.getNetwork();
  console.log("部署网络:", networkInfo.name, "Chain ID:", networkInfo.chainId);

  console.log("\n验证部署是否成功...");
  const owner = await redPacket.owner();
  console.log("合约Owner:", owner);
  console.log("是否为部署者:", owner === deployer.address ? "✅ 是" : "❌ 否");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("部署失败:", error);
    process.exit(1);
  });