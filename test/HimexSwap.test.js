const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HIMEX Swap Smart Contracts Suite", function () {
  let owner, user;
  const OFFICIAL_RECEIVER = "0x3f48248FFE235a5205d1D781fB6c852c71fc1556";
  const LISTING_FEE = ethers.parseUnits("5.0", 18); // 5 USDT

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();
  });

  it("Should configure the official DEX fee receiver to 0x3f48248FFE235a5205d1D781fB6c852c71fc1556", async function () {
    const ListingFee = await ethers.getContractFactory("HimexSwapListingFee");
    const listingFee = await ListingFee.deploy(
      OFFICIAL_RECEIVER,
      ethers.ZeroAddress,
      LISTING_FEE
    );
    await listingFee.waitForDeployment();

    expect(await listingFee.feeReceiver()).to.equal(OFFICIAL_RECEIVER);
    expect(await listingFee.listingFeeAmount()).to.equal(LISTING_FEE);
  });

  it("Should allow only owner to modify listing fee and fee receiver", async function () {
    const ListingFee = await ethers.getContractFactory("HimexSwapListingFee");
    const listingFee = await ListingFee.deploy(
      OFFICIAL_RECEIVER,
      ethers.ZeroAddress,
      LISTING_FEE
    );
    await listingFee.waitForDeployment();

    // User attempts to change fee
    await expect(
      listingFee.connect(user).setListingFee(ethers.parseUnits("10.0", 18))
    ).to.be.revertedWith("HimexSwap: caller is not the owner");

    // Owner changes fee
    await listingFee.connect(owner).setListingFee(ethers.parseUnits("10.0", 18));
    expect(await listingFee.listingFeeAmount()).to.equal(ethers.parseUnits("10.0", 18));
  });

  it("Should respect emergency pause switch", async function () {
    const ListingFee = await ethers.getContractFactory("HimexSwapListingFee");
    const listingFee = await ListingFee.deploy(
      OFFICIAL_RECEIVER,
      ethers.ZeroAddress,
      LISTING_FEE
    );
    await listingFee.waitForDeployment();

    await listingFee.connect(owner).setEmergencyPause(true);
    expect(await listingFee.isPaused()).to.equal(true);

    await expect(
      listingFee.connect(user).listToken(user.address, "Test", "TST", 18)
    ).to.be.revertedWith("HimexSwap: listing contract is paused");
  });
});
