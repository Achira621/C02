const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarbonCredit", function () {
  let carbonCredit;
  let owner;
  let minter;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, minter, user1, user2] = await ethers.getSigners();
    
    const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
    carbonCredit = await CarbonCredit.deploy();
    await carbonCredit.deployed();
    
    // Grant minter role to minter account
    await carbonCredit.grantRole(await carbonCredit.MINTER_ROLE(), minter.address);
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await carbonCredit.hasRole(await carbonCredit.DEFAULT_ADMIN_ROLE(), owner.address)).to.be.true;
    });

    it("Should grant minter role to deployer", async function () {
      expect(await carbonCredit.hasRole(await carbonCredit.MINTER_ROLE(), owner.address)).to.be.true;
    });
  });

  describe("Minting", function () {
    it("Should allow minter to mint credits", async function () {
      const projectId = "PROJECT_001";
      const amount = 100;
      const metadata = "QmTest123";
      
      await carbonCredit.connect(minter).mint(user1.address, projectId, amount, metadata);
      
      expect(await carbonCredit.balanceOf(user1.address, 1)).to.equal(amount);
      expect(await carbonCredit.getProjectId(1)).to.equal(projectId);
      expect(await carbonCredit.getTokenId(projectId)).to.equal(1);
    });

    it("Should fail if non-minter tries to mint", async function () {
      const projectId = "PROJECT_001";
      const amount = 100;
      const metadata = "QmTest123";
      
      await expect(
        carbonCredit.connect(user1).mint(user1.address, projectId, amount, metadata)
      ).to.be.reverted;
    });

    it("Should create new token for new project", async function () {
      const projectId = "PROJECT_001";
      const amount = 100;
      const metadata = "QmTest123";
      
      await carbonCredit.connect(minter).mint(user1.address, projectId, amount, metadata);
      
      expect(await carbonCredit.getTokenId(projectId)).to.equal(1);
    });

    it("Should reuse token for existing project", async function () {
      const projectId = "PROJECT_001";
      const metadata = "QmTest123";
      
      await carbonCredit.connect(minter).mint(user1.address, projectId, 100, metadata);
      await carbonCredit.connect(minter).mint(user2.address, projectId, 50, metadata);
      
      expect(await carbonCredit.getTokenId(projectId)).to.equal(1);
      expect(await carbonCredit.balanceOf(user1.address, 1)).to.equal(100);
      expect(await carbonCredit.balanceOf(user2.address, 1)).to.equal(50);
    });
  });

  describe("Transfers", function () {
    beforeEach(async function () {
      await carbonCredit.connect(minter).mint(user1.address, "PROJECT_001", 100, "QmTest123");
    });

    it("Should allow transfer of credits", async function () {
      await carbonCredit.connect(user1).safeTransferFrom(user1.address, user2.address, 1, 50, "0x");
      
      expect(await carbonCredit.balanceOf(user1.address, 1)).to.equal(50);
      expect(await carbonCredit.balanceOf(user2.address, 1)).to.equal(50);
    });

    it("Should fail if insufficient balance", async function () {
      await expect(
        carbonCredit.connect(user1).safeTransferFrom(user1.address, user2.address, 1, 150, "0x")
      ).to.be.reverted;
    });
  });

  describe("Retirement", function () {
    beforeEach(async function () {
      await carbonCredit.connect(minter).mint(user1.address, "PROJECT_001", 100, "QmTest123");
    });

    it("Should allow retirement of credits", async function () {
      await carbonCredit.connect(user1).retire(1, 30, "Voluntary retirement");
      
      expect(await carbonCredit.balanceOf(user1.address, 1)).to.equal(70);
      expect(await carbonCredit.getRetiredAmount(1)).to.equal(30);
    });

    it("Should fail if insufficient balance", async function () {
      await expect(
        carbonCredit.connect(user1).retire(1, 150, "Voluntary retirement")
      ).to.be.reverted;
    });
  });

  describe("Metadata", function () {
    it("Should return correct URI", async function () {
      const metadata = "QmTest123";
      await carbonCredit.connect(minter).mint(user1.address, "PROJECT_001", 100, metadata);
      
      expect(await carbonCredit.uri(1)).to.equal(`https://gateway.pinata.cloud/ipfs/${metadata}`);
    });

    it("Should allow admin to update metadata", async function () {
      const metadata = "QmTest123";
      await carbonCredit.connect(minter).mint(user1.address, "PROJECT_001", 100, metadata);
      
      const newMetadata = "QmNew456";
      await carbonCredit.updateMetadata(1, newMetadata);
      
      expect(await carbonCredit.uri(1)).to.equal(`https://gateway.pinata.cloud/ipfs/${newMetadata}`);
    });
  });

  describe("Pausing", function () {
    it("Should allow admin to pause contract", async function () {
      await carbonCredit.pause();
      expect(await carbonCredit.paused()).to.be.true;
    });

    it("Should prevent transfers when paused", async function () {
      await carbonCredit.connect(minter).mint(user1.address, "PROJECT_001", 100, "QmTest123");
      await carbonCredit.pause();
      
      await expect(
        carbonCredit.connect(user1).safeTransferFrom(user1.address, user2.address, 1, 50, "0x")
      ).to.be.reverted;
    });
  });
});