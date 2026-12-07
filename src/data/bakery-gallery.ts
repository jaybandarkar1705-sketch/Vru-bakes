import type { PictureRailItem } from "@/components/ui/picture-rail-gallery";
import type { CorridorCard } from "@/components/sections/EndlessCorridorHero";

import chocolateCakeBerryImg from "@/assets/bakery/chocolate-cake-berry.jpg";
import strawberryDreamImg from "@/assets/bakery/strawberry-1.jpg";
import redVelvetRomanceImg from "@/assets/bakery/red-velvet-1.jpg";
import goldenCroissantImg from "@/assets/bakery/croissant-1.jpg";
import brownieBlissImg from "@/assets/bakery/brownie-1.jpg";
import vanillaCloudImg from "@/assets/bakery/strawberry-2.jpg";
import cupcakeCollectionImg from "@/assets/bakery/chocolate-cupcake-dark.jpg";
import cheesecakeDelightImg from "@/assets/bakery/cheesecake-1.jpg";

import chocolatePetitImg from "@/assets/bakery/chocolate-1.jpg";
import browniePlatterImg from "@/assets/bakery/chocolate-cake-dark.jpg";
import painAuChocolatImg from "@/assets/bakery/croissant-2.jpg";
import celebrationTierImg from "@/assets/bakery/vanilla-1.jpg";
import macaronCoffretImg from "@/assets/bakery/macaron-1.jpg";
import bundtCakesImg from "@/assets/bakery/pastry-case.jpg";
import chocolateDonutsImg from "@/assets/bakery/bakery-1.jpg";
import artisanDonutsImg from "@/assets/bakery/bakery-2.jpg";
import cupcakeBoardImg from "@/assets/bakery/chocolate-cupcake-board.jpg";
import sprinkleCupcakesImg from "@/assets/bakery/cupcake-2.jpg";

export const SIGNATURE_CREATIONS: PictureRailItem[] = [
  {
    id: "the-chocolate-indulgence",
    title: "The Chocolate Indulgence",
    artist: "Signature Cakes Collection",
    year: "Artisan Batch",
    image: chocolateCakeBerryImg,
    aspect: 0.75,
    frame: "black",
    mat: true,
    drop: 0.48,
    tag: "Signature",
    details: [
      "Belgian Dark Chocolate Ganache",
      "Glossy Mirror Drip Finish",
      "Seasonal Red Berries",
    ],
  },
  {
    id: "strawberry-dream",
    title: "Strawberry Dream",
    artist: "Fresh Fruit Patisserie",
    year: "House Classic",
    image: strawberryDreamImg,
    aspect: 1,
    frame: "oak",
    mat: true,
    drop: 0.72,
    tag: "Bestseller",
    details: [
      "Sun-Ripened Strawberries",
      "Chiffon Vanilla Sponge",
      "Delicate Sugar Dusting",
    ],
  },
  {
    id: "red-velvet-romance",
    title: "Red Velvet Romance",
    artist: "Celebration Cake Atelier",
    year: "Morning Bake",
    image: redVelvetRomanceImg,
    aspect: 4 / 3,
    frame: "white",
    mat: false,
    drop: 0.54,
    tag: "Customer Favourite",
    details: [
      "Velvet Cocoa Crumb",
      "Whipped Cream Cheese Swirl",
      "Fresh Orchard Berry Crown",
    ],
  },
  {
    id: "golden-croissant",
    title: "Golden Croissant",
    artist: "Viennoiserie Counter",
    year: "Baked Daily",
    image: goldenCroissantImg,
    aspect: 1.5,
    frame: "oak",
    mat: true,
    drop: 0.86,
    tag: "Freshly Baked",
    details: [
      "Laminated Butter Pastry",
      "Crisp Honeycomb Layers",
      "Warm Golden Crust",
    ],
  },
  {
    id: "brownie-bliss",
    title: "Brownie Bliss",
    artist: "Cocoa Reserve",
    year: "Small Batch",
    image: brownieBlissImg,
    aspect: 0.75,
    frame: "black",
    mat: false,
    drop: 0.42,
    tag: "Rich & Fudgy",
    details: [
      "Dense Fudge Center",
      "Crisp Crackled Top",
      "Warm Chocolate Pour",
    ],
  },
  {
    id: "vanilla-cloud",
    title: "Vanilla Cloud",
    artist: "Botanical Sponge Series",
    year: "Handcrafted",
    image: vanillaCloudImg,
    aspect: 1,
    frame: "white",
    mat: true,
    drop: 0.78,
    tag: "Special",
    details: [
      "Light Vanilla Buttercream",
      "Fresh Strawberry Crown",
      "Pressed Chamomile Petals",
    ],
  },
  {
    id: "cupcake-collection",
    title: "Cupcake Collection",
    artist: "Petite Indulgences",
    year: "Curated Selection",
    image: cupcakeCollectionImg,
    aspect: 4 / 3,
    frame: "oak",
    mat: true,
    drop: 0.60,
    tag: "Handmade",
    details: [
      "Hand-Piped Ganache Frosting",
      "Rich Cocoa Sponge Base",
      "Finished With Satin Swirls",
    ],
  },
  {
    id: "cheesecake-delight",
    title: "Cheesecake Delight",
    artist: "Creamery Reserve",
    year: "Chilled Classic",
    image: cheesecakeDelightImg,
    aspect: 1.5,
    frame: "black",
    mat: false,
    drop: 0.92,
    tag: "Must Try",
    details: [
      "Velvety Cream Filling",
      "Toasted Crumb Crust",
      "Glossy Dark Berry Compote",
    ],
  },
];

export const CORRIDOR_CARDS: CorridorCard[] = [
  {
    id: "corridor-1",
    title: "Three-Tier Berry Velvet",
    subtitle: "Celebration Cakes",
    image: celebrationTierImg,
  },
  {
    id: "corridor-2",
    title: "Dark Ganache Petit-Fours",
    subtitle: "Patisserie Reserve",
    image: chocolatePetitImg,
  },
  {
    id: "corridor-3",
    title: "Pain au Chocolat Tray",
    subtitle: "Morning Viennoiserie",
    image: painAuChocolatImg,
  },
  {
    id: "corridor-4",
    title: "French Macaron Coffret",
    subtitle: "Handcrafted Confectionery",
    image: macaronCoffretImg,
  },
  {
    id: "corridor-5",
    title: "Glazed Rosewater Bundts",
    subtitle: "Tea Time Classics",
    image: bundtCakesImg,
  },
  {
    id: "corridor-6",
    title: "Belgian Glazed Brioche",
    subtitle: "Artisan Donuts",
    image: chocolateDonutsImg,
  },
  {
    id: "corridor-7",
    title: "Fudge Square Platter",
    subtitle: "Cocoa Atelier",
    image: browniePlatterImg,
  },
  {
    id: "corridor-8",
    title: "Pistachio Rose Donuts",
    subtitle: "Small-Batch Glaze",
    image: artisanDonutsImg,
  },
];

export interface SpecialityItem {
  id: string;
  category: string;
  title: string;
  description: string;
  image: string;
}

export const SPECIALITIES: SpecialityItem[] = [
  {
    id: "spec-cakes",
    category: "Signature Layer Cakes",
    title: "Artisan Celebration Cakes",
    description:
      "Multi-layered sponge cakes finished with satin ganache, fresh seasonal berries, and hand-sculpted buttercream.",
    image: celebrationTierImg,
  },
  {
    id: "spec-viennoiserie",
    category: "Morning Bake",
    title: "Laminated French Pastries",
    description:
      "Slow-fermented dough folded with cultured butter for crisp, caramelized layers straight from our stone deck ovens.",
    image: painAuChocolatImg,
  },
  {
    id: "spec-patisserie",
    category: "Gifting & Bites",
    title: "Macarons & Glazed Tea Cakes",
    description:
      "Delicate almond-shell macarons and tender glazed mini bundt cakes crafted for thoughtful gifting and afternoon tables.",
    image: bundtCakesImg,
  },
];

export interface BestSellerItem {
  id: string;
  name: string;
  badge: string;
  note: string;
  image: string;
}

export const BEST_SELLERS: BestSellerItem[] = [
  {
    id: "bs-1",
    name: "Signature Chocolate Ganache Cake",
    badge: "Signature",
    note: "Velvety dark chocolate glaze crowned with fresh strawberries and currants.",
    image: chocolateCakeBerryImg,
  },
  {
    id: "bs-2",
    name: "Artisan Macaron Selection",
    badge: "Gift Favourite",
    note: "Assorted pastel almond shells piped with silky ganache and fruit curds.",
    image: macaronCoffretImg,
  },
  {
    id: "bs-3",
    name: "Pistachio & Dark Chocolate Donuts",
    badge: "Fresh Daily",
    note: "Brioche-style rings finished with mirror chocolate, pistachio, and toasted coconut.",
    image: artisanDonutsImg,
  },
  {
    id: "bs-4",
    name: "Layered Espresso Petit-Fours",
    badge: "Chef's Pick",
    note: "Delicate sponge squares drizzled in dark chocolate with whipped caramel peaks.",
    image: chocolatePetitImg,
  },
];

export const CUSTOM_CAKE_IMAGES = {
  featured: celebrationTierImg,
  secondary: vanillaCloudImg,
  detail: cupcakeBoardImg,
};

export interface PhotoGalleryItem {
  id: string;
  title: string;
  caption: string;
  image: string;
  span?: string;
}

export const PHOTO_GALLERY_ITEMS: PhotoGalleryItem[] = [
  {
    id: "pg-1",
    title: "Morning Croissant Dusting",
    caption: "Warm croissants finished with snow-fine confectioners' sugar.",
    image: goldenCroissantImg,
    span: "md:col-span-2",
  },
  {
    id: "pg-2",
    title: "Three-Tier Berry Velvet",
    caption: "Custom celebration tiers dressed with seasonal fruit.",
    image: celebrationTierImg,
  },
  {
    id: "pg-3",
    title: "Fudge & Ganache Pour",
    caption: "Dense cocoa brownies finished while warm.",
    image: brownieBlissImg,
  },
  {
    id: "pg-4",
    title: "Glazed Brioche Pair",
    caption: "Satin chocolate icing with crisp vanilla ribbons.",
    image: chocolateDonutsImg,
  },
  {
    id: "pg-5",
    title: "Pastel Sprinkle Cupcakes",
    caption: "Playful celebration boxes crafted for studio parties.",
    image: sprinkleCupcakesImg,
    span: "md:col-span-2",
  },
];
