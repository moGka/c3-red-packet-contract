import { expect } from "chai";
import hre from "hardhat";

describe("RedPacket", function () {
  async function deployRedPacketFixture() {
    const [owner, creator, user1, user2, user3] = await hre.ethers.getSigners();

    const RedPacket = await hre.ethers.getContractFactory("RedPacket");
    const redPacket = await RedPacket.deploy();

    return { redPacket, owner, creator, user1, user2, user3 };
  }

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      const { redPacket } = await deployRedPacketFixture();
      expect(await redPacket.redPacketExists()).to.be.false;
    });
  });

  describe("Create Red Packet", function () {
    it("Should create red packet successfully", async function () {
      const { redPacket, creator } = await deployRedPacketFixture();
      
      const amount = hre.ethers.parseEther("1.0");
      const count = 5;

      await expect(redPacket.connect(creator).createRedPacket(count, { value: amount }))
        .to.emit(redPacket, "RedPacketCreated")
        .withArgs(creator.address, amount, count);

      expect(await redPacket.creator()).to.equal(creator.address);
      expect(await redPacket.totalAmount()).to.equal(amount);
      expect(await redPacket.remainingAmount()).to.equal(amount);
      expect(await redPacket.totalCount()).to.equal(count);
      expect(await redPacket.remainingCount()).to.equal(count);
    });

    it("Should revert if amount is zero", async function () {
      const { redPacket, creator } = await loadFixture(deployRedPacketFixture);
      
      await expect(redPacket.connect(creator).createRedPacket(5, { value: 0 }))
        .to.be.revertedWith("创建红包金额必须大于0");
    });

    it("Should revert if count is zero", async function () {
      const { redPacket, creator } = await loadFixture(deployRedPacketFixture);
      
      await expect(redPacket.connect(creator).createRedPacket(0, { value: ethers.parseEther("1.0") }))
        .to.be.revertedWith("领取数必须大于0");
    });
  });

  describe("Claim Red Packet", function () {
    beforeEach(async function () {
      const { redPacket, creator } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 3;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });
    });

    it("Should allow user to claim red packet", async function () {
      const { redPacket, user1 } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 3;
      
      await redPacket.connect(user1).createRedPacket(count, { value: amount });

      const balanceBefore = await ethers.provider.getBalance(user1.address);
      
      await expect(redPacket.connect(user1).claimRedPacket())
        .to.emit(redPacket, "RedPacketClaimed");

      expect(await redPacket.hasUserClaimed(user1.address)).to.be.true;
      expect(await redPacket.remainingCount()).to.equal(count - 1);
    });

    it("Should prevent double claiming", async function () {
      const { redPacket, creator, user1 } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 3;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });
      await redPacket.connect(user1).claimRedPacket();

      await expect(redPacket.connect(user1).claimRedPacket())
        .to.be.revertedWith("你已经抢过红包了");
    });

    it("Should distribute all funds when all packets are claimed", async function () {
      const { redPacket, creator, user1, user2, user3 } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 3;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });

      await redPacket.connect(user1).claimRedPacket();
      await redPacket.connect(user2).claimRedPacket();
      await redPacket.connect(user3).claimRedPacket();

      expect(await redPacket.remainingCount()).to.equal(0);
      expect(await redPacket.remainingAmount()).to.equal(0);
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      const { redPacket, creator } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 5;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });
    });

    it("Should return correct red packet info", async function () {
      const { redPacket, creator } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 5;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });

      const info = await redPacket.getRedPacketInfo();
      expect(info[0]).to.equal(creator.address); // creator
      expect(info[1]).to.equal(amount); // totalAmount
      expect(info[2]).to.equal(amount); // remainingAmount
      expect(info[3]).to.equal(count); // totalCount
      expect(info[4]).to.equal(count); // remainingCount
    });

    it("Should return correct remaining count", async function () {
      const { redPacket, creator } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 5;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });

      expect(await redPacket.getRedPacketRemainingCount()).to.equal(count);
    });

    it("Should return correct balance", async function () {
      const { redPacket, creator } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 5;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });

      expect(await redPacket.getRedPacketBalance()).to.equal(amount);
    });

    it("Should track claim records", async function () {
      const { redPacket, creator, user1 } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 3;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });
      await redPacket.connect(user1).claimRedPacket();

      const records = await redPacket.getClaimRecords();
      expect(records.length).to.equal(1);
      expect(records[0].claimer).to.equal(user1.address);
      expect(records[0].amount).to.be.greaterThan(0);
    });

    it("Should correctly track user claim status", async function () {
      const { redPacket, creator, user1, user2 } = await loadFixture(deployRedPacketFixture);
      const amount = ethers.parseEther("1.0");
      const count = 3;
      
      await redPacket.connect(creator).createRedPacket(count, { value: amount });
      
      expect(await redPacket.hasUserClaimed(user1.address)).to.be.false;
      expect(await redPacket.hasUserClaimed(user2.address)).to.be.false;
      
      await redPacket.connect(user1).claimRedPacket();
      
      expect(await redPacket.hasUserClaimed(user1.address)).to.be.true;
      expect(await redPacket.hasUserClaimed(user2.address)).to.be.false;
    });
  });
});