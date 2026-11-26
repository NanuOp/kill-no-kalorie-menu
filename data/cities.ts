import type { City, CitySlug } from "@/lib/menuTypes";

export const cities: Record<CitySlug, City> = {
  thane: {
    slug: "thane",
    name: "Thane",
    region: "Mumbai · Naupada, Thane West",
    tagline: "The flagship. Where it all began.",
    rating: 4.0,
    reviewCount: 1976,
    address: [
      "Kulkarni CHS, Ghantali Devi Rd,",
      "Near Sai Baba Mandir, Naupada,",
      "Thane West, MH 400602",
    ],
    hours: "12:30 PM – 10:00 PM",
    phone: { label: "080821 60869", href: "tel:08082160869" },
    priceRange: "₹200 – ₹400",
    heroImage: "/menu/china-pizza.webp",
    accent: "berry",
    menuPdf: "/menu/menu%20KNK_Thane_2024_1.pdf",
    mapsQuery: "Kill+No+Kalorie+Thane",
    links: {
      swiggy: "https://www.swiggy.com/city/mumbai/kill-no-kalorie-thane-west-rest34423",
      zomato: "https://www.zomato.com/mumbai/kill-no-kalorie-naupada-thane-west",
      instagram: "https://www.instagram.com/killnokalorie/?hl=en",
      district: "https://www.district.in/dining/mumbai/kill-no-kalorie-naupada-thane-west",
    },
  },
  gandhidham: {
    slug: "gandhidham",
    name: "Gandhidham",
    region: "Gujarat",
    tagline: "Desert warmth, the same indulgence.",
    rating: 3.7,
    reviewCount: 798,
    address: [
      "Shop no 154, Ward no 6, Plot no 2,",
      "Next to HDFC Bank, Ward 7,",
      "Gandhidham, Gujarat 370205",
    ],
    hours: "11:30 AM – 11:30 PM",
    priceRange: "₹200 – ₹400",
    heroImage: "/menu/double-decker.webp",
    accent: "mango",
    menuPdf: "/menu/menu%20KNK_ganhdidham.pdf",
    mapsQuery: "Kill+No+Kalorie+Gandhidham",
    links: {
      swiggy: "https://www.swiggy.com/city/gandhidham/kill-no-kalorie-gopalpuri-rest1025021",
      zomato: "https://www.zomato.com/gandhidham/kill-no-kalorie-gandhidham-locality/order",
      instagram: "https://www.instagram.com/killnokalorie_gandhidham/",
    },
  },
  chennai: {
    slug: "chennai",
    name: "Chennai",
    region: "Nungambakkam",
    tagline: "South Indian energy, served loaded.",
    rating: 3.6,
    reviewCount: 334,
    address: [
      "First Floor, RNJ Enclave, No: 11,",
      "Mahalingapuram Main Rd,",
      "Nungambakkam, Chennai, TN 600034",
    ],
    hours: "12:30 PM – 10:30 PM",
    phone: { label: "+91 73050 26217", href: "tel:+917305026217" },
    priceRange: "₹200 – ₹600",
    heroImage: "/menu/hero-freakshake.webp",
    accent: "berry",
    menuPdf: "/menu/Main%20menu_KNK_aug2025.pdf",
    mapsQuery: "Kill+No+Kalorie+Chennai",
    links: {
      swiggy: "https://www.swiggy.com/city/chennai/kill-no-kalorie-mahalingapuram-main-road-nungambakkam-rest794154",
      zomato: "https://www.zomato.com/chennai/kill-no-kalorie-1-nungambakkam",
      instagram: "https://www.instagram.com/killnokalorie_nungambakkam/",
      district: "https://www.district.in/dining/chennai/kill-no-kalorie-1-nungambakkam",
    },
  },
};

export const citySlugs: CitySlug[] = ["thane", "gandhidham", "chennai"];

export const cityList: City[] = citySlugs.map((s) => cities[s]);

export function mapEmbedSrc(query: string): string {
  return `https://www.google.com/maps?q=${query}&output=embed`;
}
