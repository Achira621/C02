import { MarketplaceListing, OrderStatus } from '@co2-marketplace/shared';
import { MarketplaceRepository as IMarketplaceRepository, Order } from '@co2-marketplace/domain';
import { prisma } from './prisma';

function mapListing(row: any): MarketplaceListing {
  return {
    id: row.id,
    creditId: row.creditId,
    sellerId: row.sellerId,
    pricePerUnit: Number(row.pricePerUnit),
    quantityAvailable: row.quantityAvailable,
    listedAt: row.listedAt,
    isActive: row.isActive,
  };
}

function mapOrder(row: any): Order {
  return {
    id: row.id,
    listingId: row.listingId,
    buyerId: row.buyerId,
    creditId: row.creditId,
    quantity: row.quantity,
    totalPrice: Number(row.totalPrice),
    status: row.status as OrderStatus,
    purchaseTxHash: row.purchaseTxHash ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class MarketplaceRepository implements IMarketplaceRepository {
  async createListing(listing: Omit<MarketplaceListing, 'id' | 'listedAt'>): Promise<MarketplaceListing> {
    const created = await prisma.marketplaceListing.create({
      data: {
        creditId: listing.creditId,
        sellerId: listing.sellerId,
        pricePerUnit: listing.pricePerUnit,
        quantityAvailable: listing.quantityAvailable,
        isActive: listing.isActive,
      },
    });
    return mapListing(created);
  }

  async getListingById(id: string): Promise<MarketplaceListing | null> {
    const listing = await prisma.marketplaceListing.findUnique({ where: { id } });
    return listing ? mapListing(listing) : null;
  }

  async getListingsBySeller(sellerId: string): Promise<MarketplaceListing[]> {
    const listings = await prisma.marketplaceListing.findMany({
      where: { sellerId },
      orderBy: { listedAt: 'desc' },
    });
    return listings.map(mapListing);
  }

  async getActiveListings(): Promise<MarketplaceListing[]> {
    const listings = await prisma.marketplaceListing.findMany({
      where: { isActive: true, quantityAvailable: { gt: 0 } },
      orderBy: { listedAt: 'desc' },
    });
    return listings.map(mapListing);
  }

  async updateListing(id: string, data: Partial<MarketplaceListing>): Promise<MarketplaceListing> {
    const updated = await prisma.marketplaceListing.update({
      where: { id },
      data: {
        ...(data.pricePerUnit !== undefined && { pricePerUnit: data.pricePerUnit }),
        ...(data.quantityAvailable !== undefined && { quantityAvailable: data.quantityAvailable }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });
    return mapListing(updated);
  }

  async deleteListing(id: string): Promise<void> {
    await prisma.marketplaceListing.delete({ where: { id } });
  }

  async createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    const created = await prisma.order.create({
      data: {
        listingId: order.listingId,
        buyerId: order.buyerId,
        creditId: order.creditId,
        quantity: order.quantity,
        totalPrice: order.totalPrice,
        status: order.status as any,
        purchaseTxHash: order.purchaseTxHash ?? null,
      },
    });
    return mapOrder(created);
  }

  async getOrderById(id: string): Promise<Order | null> {
    const order = await prisma.order.findUnique({ where: { id } });
    return order ? mapOrder(order) : null;
  }

  async getOrdersByBuyer(buyerId: string): Promise<Order[]> {
    const orders = await prisma.order.findMany({
      where: { buyerId },
      orderBy: { createdAt: 'desc' },
    });
    return orders.map(mapOrder);
  }

  async getOrdersBySeller(sellerId: string): Promise<Order[]> {
    const orders = await prisma.order.findMany({
      where: { listing: { sellerId } },
      orderBy: { createdAt: 'desc' },
    });
    return orders.map(mapOrder);
  }

  async updateOrder(id: string, data: Partial<Order>): Promise<Order> {
    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(data.status !== undefined && { status: data.status as any }),
        ...(data.purchaseTxHash !== undefined && { purchaseTxHash: data.purchaseTxHash ?? null }),
      },
    });
    return mapOrder(updated);
  }
}
