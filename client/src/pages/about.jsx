import { Link } from "react-router-dom";
import {
  ShoppingBag,
  ShieldCheck,
  Truck,
  Heart,
  Sparkles,
  ArrowRight,
  Users,
  Target,
} from "lucide-react";

const values = [
  {
    icon: <ShieldCheck size={25} />,
    title: "Trust & Reliability",
    description:
      "We want every customer to shop with confidence through a reliable and secure shopping experience.",
  },
  {
    icon: <Heart size={25} />,
    title: "Customer First",
    description:
      "Our goal is to make shopping easier and more enjoyable by putting customer needs first.",
  },
  {
    icon: <Sparkles size={25} />,
    title: "Simplicity",
    description:
      "We believe online shopping should be straightforward, convenient, and accessible to everyone.",
  },
  {
    icon: <Truck size={25} />,
    title: "Convenience",
    description:
      "Discover products, explore your options, and enjoy a smooth shopping journey in one place.",
  },
];

export default function About() {
  return (
    <div className="bg-[#FAF9F6] text-[#222222]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#222222] px-6 py-24 text-white sm:py-32">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#C69B55]/20" />
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-[#C69B55]/20" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C69B55]">
            Get to know us
          </span>

          <h1 className="mt-6 text-4xl font-semibold leading-tight sm:text-6xl">
            More Than Shopping.
            <span className="block text-[#C69B55]">
              It's the Shteri Experience.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-gray-300 sm:text-base">
            Welcome to Shteri, your destination for discovering products you
            love. We are here to make everyday shopping simpler, more
            convenient, and enjoyable.
          </p>

          <Link
            to="/"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#C69B55] px-7 py-3.5 text-sm font-semibold text-[#222222] transition hover:bg-[#D7B77E]"
          >
            Explore Shteri
          </Link>
        </div>
      </section>

      {/* Our Story */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A47B3C]">
            Our Story
          </span>

          <h2 className="mt-5 text-3xl font-semibold leading-tight sm:text-4xl">
            Making everyday shopping
            <span className="text-[#A47B3C]"> easier.</span>
          </h2>

          <p className="mt-7 text-sm leading-8 text-gray-600">
            Shteri was created with a simple idea: online shopping should be
            easy, convenient, and enjoyable. We bring products together in one
            place, helping customers discover what they need without unnecessary
            complications.
          </p>

          <p className="mt-5 text-sm leading-8 text-gray-600">
            From exploring our collection to placing an order, every part of the
            experience is designed to make shopping feel simple. We aim to build
            a platform where customers can shop comfortably and confidently.
          </p>
        </div>

        <div className="relative">
          <div className="absolute -bottom-5 -left-5 h-full w-full rounded-2xl border-2 border-[#C69B55]/40" />
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
            alt="Modern retail shopping experience"
            className="relative h-[360px] w-full rounded-2xl object-cover shadow-xl sm:h-[440px]"
          />
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-[#F0EDE7] px-6 py-20">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-9 shadow-sm sm:p-11">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F0EDE7] text-[#A47B3C]">
              <Target size={27} />
            </div>

            <h3 className="mt-7 text-2xl font-semibold">Our Mission</h3>
            <p className="mt-4 text-sm leading-8 text-gray-600">
              To provide a convenient and user-friendly online shopping platform
              where customers can discover products, make informed choices, and
              enjoy a smooth purchasing experience.
            </p>
          </div>

          <div className="rounded-2xl bg-[#222222] p-9 text-white shadow-sm sm:p-11">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C69B55]/15 text-[#C69B55]">
              <Users size={27} />
            </div>

            <h3 className="mt-7 text-2xl font-semibold">Our Vision</h3>
            <p className="mt-4 text-sm leading-8 text-gray-300">
              To become a trusted shopping destination that connects customers
              with products they love while continuously improving the online
              shopping experience.
            </p>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A47B3C]">
            What matters to us
          </span>

          <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
            The values behind Shteri
          </h2>

          <p className="mt-5 text-sm leading-7 text-gray-500">
            Everything we do is guided by our commitment to creating a better
            shopping experience.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-2xl border border-[#EAE5DC] bg-white p-7 transition duration-300 hover:-translate-y-2 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0EDE7] text-[#A47B3C]">
                {value.icon}
              </div>

              <h3 className="mt-6 text-lg font-semibold">{value.title}</h3>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#222222] px-7 py-16 text-center text-white sm:px-12">
          <ShoppingBag size={34} className="mx-auto text-[#C69B55]" />

          <h2 className="mt-6 text-3xl font-semibold sm:text-4xl">
            Ready to discover Shteri?
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-300">
            Explore our collection and find something you'll love. Your next
            favorite product might be just a click away.
          </p>

          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#C69B55] px-8 py-3.5 text-sm font-semibold text-[#222222] transition hover:bg-[#D7B77E]"
          >
            Start Shopping
          </Link>
        </div>
      </section>
    </div>
  );
}
