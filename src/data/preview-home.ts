import type { Category } from "@/types/category";
import type { Listing } from "@/types/listing";
import type { Testimonial } from "@/types/review";

/**
 * UI preview fallback data used strictly when NEXT_PUBLIC_API_URL is not yet
 * configured. Once the Express + MongoDB backend URL is set in .env.local,
 * homepage sections fetch live records from the API.
 */

export const PREVIEW_FEATURED_LISTINGS: Listing[] = [
  {
    _id: "preview-sofa-1",
    title: "Mid-Century 3-Seater Velvet Sofa",
    description:
      "Clean emerald-toned frame with solid teak legs, lightly used in a smoke-free apartment for 8 months.",
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80",
    ],
    price: 18500,
    categoryId: { _id: "cat-furniture", name: "Furniture" },
    condition: "like-new",
    location: "Dhanmondi, Dhaka",
    sellerId: { _id: "seller-1", name: "Nafis Rahman", sellerStatus: "approved" },
    status: "approved",
    isFeatured: true,
    views: 248,
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    _id: "preview-camera-2",
    title: "Fujifilm X-T30 II Mirrorless Camera",
    description:
      "Includes 18–55mm kit lens, two original batteries, leather strap, and full retail box with invoice.",
    images: [
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80",
    ],
    price: 68000,
    categoryId: { _id: "cat-electronics", name: "Electronics" },
    condition: "used",
    location: "Banani, Dhaka",
    sellerId: { _id: "seller-2", name: "Farhan Karim", sellerStatus: "approved" },
    status: "approved",
    isFeatured: true,
    views: 412,
    createdAt: "2026-12-11T12:30:00.000Z",
  },
  {
    _id: "preview-laptop-3",
    title: "MacBook Air M2 (8GB / 256GB)",
    description:
      "Battery health 96%, zero scratches on screen or chassis. Original MagSafe charger and sleeve included.",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    ],
    price: 89000,
    categoryId: { _id: "cat-electronics", name: "Electronics" },
    condition: "like-new",
    location: "GEC Circle, Chattogram",
    sellerId: { _id: "seller-3", name: "Tasnim Akter", sellerStatus: "approved" },
    status: "approved",
    isFeatured: true,
    views: 530,
    createdAt: "2026-12-12T08:15:00.000Z",
  },
  {
    _id: "preview-bike-4",
    title: "Trek Marlin 5 Mountain Bicycle",
    description:
      "Aluminum frame size M, hydraulic disc brakes, recently serviced gears and fresh knobby tires.",
    images: [
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80",
    ],
    price: 34500,
    categoryId: { _id: "cat-vehicles", name: "Vehicles" },
    condition: "used",
    location: "Uttara Sector 7, Dhaka",
    sellerId: { _id: "seller-4", name: "Samiul Haque", sellerStatus: "approved" },
    status: "approved",
    isFeatured: true,
    views: 194,
    createdAt: "2026-12-13T14:00:00.000Z",
  },
  {
    _id: "preview-headphones-5",
    title: "Sony WH-1000XM5 Noise Cancelling",
    description:
      "Refurbished with brand-new ear cushions, crisp sound, carrying case, and USB-C charging cable.",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    ],
    price: 21500,
    categoryId: { _id: "cat-electronics", name: "Electronics" },
    condition: "refurbished",
    location: "Zindabazar, Sylhet",
    sellerId: { _id: "seller-5", name: "Mahir Chowdhury", sellerStatus: "approved" },
    status: "approved",
    isFeatured: true,
    views: 306,
    createdAt: "2026-12-14T16:45:00.000Z",
  },
  {
    _id: "preview-watch-6",
    title: "Minimalist Leather Strap Watch",
    description:
      "Unworn gift piece with sapphire glass, stainless steel case, original cushion box, and warranty card.",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    ],
    price: 6200,
    categoryId: { _id: "cat-fashion", name: "Fashion" },
    condition: "new",
    location: "Mirpur DOHS, Dhaka",
    sellerId: { _id: "seller-6", name: "Raisa Islam", sellerStatus: "approved" },
    status: "approved",
    isFeatured: true,
    views: 175,
    createdAt: "2026-12-15T09:20:00.000Z",
  },
];

export const PREVIEW_CATEGORIES: Category[] = [
  {
    _id: "electronics",
    name: "Electronics",
    description: "Phones, laptops, audio & cameras",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    listingCount: 184,
  },
  {
    _id: "furniture",
    name: "Furniture",
    description: "Sofas, desks, chairs & decor",
    image:
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    listingCount: 96,
  },
  {
    _id: "vehicles",
    name: "Vehicles",
    description: "Bikes, scooters, cars & gear",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    listingCount: 72,
  },
  {
    _id: "books",
    name: "Books",
    description: "Academic, fiction & rare editions",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    listingCount: 143,
  },
  {
    _id: "fashion",
    name: "Fashion",
    description: "Watches, bags, sneakers & apparel",
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    listingCount: 128,
  },
  {
    _id: "home-appliances",
    name: "Home Appliances",
    description: "Kitchen, cooling & daily essentials",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80",
    isActive: true,
    listingCount: 64,
  },
];

export const PREVIEW_TESTIMONIALS: Testimonial[] = [
  {
    _id: "rev-1",
    orderId: "ord-1001",
    rating: 5,
    comment:
      "Bought a MacBook Air from a verified seller in Chattogram. Online payment verification gave me complete peace of mind — it arrived exactly as pictured.",
    createdAt: "2026-12-08T10:00:00.000Z",
    reviewerName: "Arifuzzaman Khan",
    reviewerLocation: "Dhanmondi, Dhaka",
    listingTitle: "MacBook Air M2",
  },
  {
    _id: "rev-2",
    orderId: "ord-1002",
    rating: 5,
    comment:
      "Selling our old furniture used to mean endless spam messages on social groups. On Bechedaw, my sofa was approved in hours and sold to a genuine buyer.",
    createdAt: "2026-12-10T14:20:00.000Z",
    reviewerName: "Nusrat Jahan",
    reviewerLocation: "Agrabad, Chattogram",
    listingTitle: "Mid-Century 3-Seater Sofa",
  },
  {
    _id: "rev-3",
    orderId: "ord-1003",
    rating: 5,
    comment:
      "The AI assistant actually narrowed down cameras under my budget in Sylhet without guessing fake ads. Best pre-owned marketplace experience I have tried.",
    createdAt: "2026-12-12T09:10:00.000Z",
    reviewerName: "Tanvir Ahmed",
    reviewerLocation: "Amberkhana, Sylhet",
    listingTitle: "Fujifilm X-T30 II",
  },
];
