import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  ShieldCheck,
  Headphones,
} from "lucide-react";

import FeaturedCarousel from "../components/featuredCarousel";
import RecentlyViewed from "../components/recentlyViewed";
import { useAuth } from "../auth/authContext";

const categories = [
  {
    name: "Electronics",
    slug: "electronics",
    description: "Discover the latest in technology.",
    image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900",
  },
  {
    name: "Fashion & Clothing",
    slug: "fashion-clothing",
    description: "Style and essentials for everyone.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900",
  },
  {
    name: "Home & Living",
    slug: "home-living",
    description: "Everything to make your space feel like home.",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900",
  },
  {
    name: "Beauty & Personal Care",
    slug: "beauty-personal-care",
    description: "Products for your everyday self-care.",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900",
  },
  {
    name: "Sports & Outdoors",
    slug: "sports-outdoors",
    description: "Gear up, stay active, and explore.",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900",
  },
  {
    name: "Kitchen & Dining",
    slug: "kitchen-dining",
    description: "Make every meal a better experience.",
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=900",
  },
  {
    name: "Baby & Kids",
    slug: "baby-kids",
    description: "Little essentials for growing families.",
    image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=900",
  },
  {
    name: "Automotive",
    slug: "automotive",
    description: "Accessories and essentials for your vehicle.",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900",
  },
  {
    name: "Office & Stationery",
    slug: "office-stationery",
    description: "Everything you need to work and study.",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900",
  },
  {
    name: "Pet Supplies",
    slug: "pet-supplies",
    description: "Everyday essentials for your pets.",
    image: "https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=900",
  },
  {
    name: "Jewelry & Accessories",
    slug: "jewelry-accessories",
    description: "The finishing touches to your style.",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=900",
  },
  {
    name: "Books & Media",
    slug: "books-media",
    description: "Discover stories, knowledge, and inspiration.",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900",
  },
];

const benefits = [
  {
    icon: Truck,
    title: "Reliable Delivery",
    text: "Convenient order delivery",
  },
  {
    icon: ShieldCheck,
    title: "Secure Shopping",
    text: "A safe shopping experience",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    text: "We're here when you need us",
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      {/* Featured Products */}
      <section id="featured">
        <FeaturedCarousel />
      </section>
      <RecentlyViewed />

      {/* Benefits */}
      <section className="mx-auto grid max-w-7xl -mt-10 gap-8 border-b border-[#e8e4dc] px-6 py-9 sm:grid-cols-3 lg:px-10">
        {benefits.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4">
            <Icon size={27} strokeWidth={1.5} className="text-[#A47B3C]" />

            <div>
              <h3 className="text-sm font-semibold text-[#222]">{title}</h3>
              <p className="mt-1 text-xs text-gray-500">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section
        id="categories"
        className="mx-auto max-w-7xl px-6 py-20 lg:px-10"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold -mt-10 uppercase tracking-[0.25em] text-[#A47B3C]">
              Discover something new
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#222] sm:text-4xl">
              Explore our collections
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
              From everyday essentials to your favorite finds, explore a
              collection for every part of your life.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#A47B3C] transition hover:gap-3"
          >
            Shop all products <ArrowRight size={17} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={`/products?category=${category.slug}`}
              className="group block"
            >
              <div className="relative overflow-hidden bg-[#F0EDE7]">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-60 w-full object-cover transition duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-black/0 transition duration-500 group-hover:bg-black/10" />

                <div className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white text-[#222] opacity-0 shadow-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight size={19} />
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-base font-semibold text-[#222] transition group-hover:text-[#A47B3C]">
                  {category.name}
                </h3>

                <p className="mt-1 text-sm leading-5 text-gray-500">
                  {category.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Banner */}
      <section className="bg-[#F0EDE7] px-6 py-20 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A47B3C]">
          Your shopping journey starts here
        </p>

        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold text-[#222] sm:text-4xl">
          Find the things you love, all in one place.
        </h2>

        {!user && (
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-3 bg-[#222] px-7 py-4 text-sm text-white transition hover:bg-[#A47B3C]"
          >
            Join Shteri
          </Link>
        )}
      </section>
    </div>
  );
}
