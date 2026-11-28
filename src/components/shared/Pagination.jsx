"use client";

import { Star } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/pagination";

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const testimonials = [
  {
    name: "Cody Fisher",
    role: "CEO, Google Inc.",
    image: "https://i.pravatar.cc/150?img=47",
    review:
      "Although this is well intentioned and the goal certainly is to reduce the quantity of these bothersome thoughts, it makes managing our pharmacy much easier.",
    rating: 5,
  },
  {
    name: "Ronald Richards",
    role: "Pharmacy Manager",
    image: "https://i.pravatar.cc/150?img=12",
    review:
      "The software is very easy to use. Inventory management, sales tracking and reports are all available in one place.",
    rating: 5,
  },
  {
    name: "Savannah Nguyen",
    role: "CEO, Quick Seba",
    image: "https://i.pravatar.cc/150?img=44",
    review:
      "Excellent pharmacy management solution. It saves time, improves accuracy and makes daily business operations easier.",
    rating: 5,
  },
  {
    name: "Brooklyn Simmons",
    role: "Pharmacy Owner",
    image: "https://i.pravatar.cc/150?img=45",
    review:
      "A great solution for managing pharmacy sales, stock and customer information. Highly recommended for pharmacy owners.",
    rating: 5,
  },
  {
    name: "Darlene Robertson",
    role: "Business Owner",
    image: "https://i.pravatar.cc/150?img=48",
    review:
      "The reporting system and stock management features are very useful. Everything is simple and well organized.",
    rating: 5,
  },
];

export default function TestimonialSection() {
  const mounted = useIsClient();

  return (
    <section
      id="testimonials"
      className="overflow-x-clip bg-base-100 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-14 text-center sm:mb-16"
        >
        

          <h2 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl md:text-4xl">
            What our <span className="text-primary">Customers Say</span>
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-base-content/70 sm:text-base">
            Discover what our customers say about their experience with
            PharmaPOS.
          </p>
        </motion.div>

        {/* Right-to-Left Auto Slider */}
        <div className="relative px-1 sm:px-3">
          {mounted ? (
            <Swiper
              dir="ltr"
              modules={[Autoplay, Pagination]}
              slidesPerView={1}
              spaceBetween={24}
              loop={true}
              speed={700}
              grabCursor={true}
              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              pagination={{
                clickable: true,
              }}
              breakpoints={{
                640: {
                  slidesPerView: 2,
                  spaceBetween: 20,
                },
                1024: {
                  slidesPerView: 3,
                  spaceBetween: 28,
                },
              }}
              className="overflow-visible pb-12"
            >
              {testimonials.map((item) => (
                <SwiperSlide key={item.name} className="h-auto">
                  <motion.div
                    whileHover={{ y: -8, scale: 1.02 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="card relative mt-10 h-full min-h-68 border border-base-200 bg-base-100 shadow-md transition-shadow duration-300 hover:border-primary/40 hover:shadow-xl"
                  >
                    {/* Floating Avatar */}
                    <div className="avatar absolute -top-9 left-1/2 -translate-x-1/2">
                      <div className="w-20 rounded-full ring-4 ring-base-100 ring-offset-2 ring-offset-primary/20">
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={80}
                          height={80}
                          className="object-cover"
                        />
                      </div>
                    </div>

                    {/* daisyUI Card Body */}
                    <div className="card-body items-center px-6 pb-7 pt-14 text-center">
                      <p className="flex-1 text-sm leading-7 text-base-content/75">
                        “{item.review}”
                      </p>

                      <div className="mt-4">
                        <h3 className="text-lg font-bold text-base-content">
                          {item.name}
                        </h3>
                        <p className="text-xs font-medium text-base-content/60">
                          {item.role}
                        </p>
                      </div>

                      {/* Stars */}
                      <div
                        className="mt-2 flex items-center justify-center gap-1"
                        aria-label={`${item.rating} out of 5 stars`}
                      >
                        {Array.from({ length: item.rating }).map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className="fill-warning text-warning"
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="grid grid-cols-1 gap-6 pb-12 pt-10 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((item) => (
                <div
                  key={item.name}
                  className="card min-h-68 border border-base-200 bg-base-100 p-6 text-center shadow-md"
                >
                  <p className="text-sm text-base-content/75">“{item.review}”</p>
                  <h3 className="mt-4 text-lg font-bold">{item.name}</h3>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pagination Dots Styling */}
      <style jsx global>{`
        #testimonials .swiper-pagination {
          bottom: 0 !important;
        }

        #testimonials .swiper-pagination-bullet {
          width: 8px;
          height: 8px;
          background: var(--color-primary, oklch(var(--p)));
          opacity: 0.3;
          transition: all 0.3s ease;
        }

        #testimonials .swiper-pagination-bullet-active {
          width: 24px;
          border-radius: 999px;
          opacity: 1;
        }
      `}</style>
    </section>
  );
}