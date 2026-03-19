import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const BANNERS = [
  "https://rukminim2.flixcart.com/fk-p-flap/3240/1580/image/940fa53ee00bd1d1.jpg?q=60",
  "https://rukminim2.flixcart.com/fk-p-flap/3240/1580/image/5a6c0f0bc1b7a636.png?q=60",
  "https://rukminim2.flixcart.com/fk-p-flap/3240/1580/image/7bfc0bd66382ed49.png?q=60",
  "https://rukminim2.flixcart.com/fk-p-flap/3240/1580/image/940fa53ee00bd1d1.jpg?q=60",
  "https://rukminim2.flixcart.com/fk-p-flap/3240/1580/image/7bfc0bd66382ed49.png?q=60",
  "https://rukminim2.flixcart.com/fk-p-flap/3240/1580/image/940fa53ee00bd1d1.jpg?q=60",
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);

  const slidesPerView = 2;
  const totalSteps = Math.ceil(BANNERS.length / slidesPerView);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % totalSteps);
    }, 3500);

    return () => clearInterval(timer);
  }, [totalSteps]);

  return (
    <div className="w-full bg-[#F8F8F6] overflow-hidden">
      <div className="max-w-[1280px] mx-auto py-3 rounded-xl">

        <div className="overflow-hidden">
          <div
            className="flex gap-4 transition-transform duration-700 ease-in-out"
            style={{
              transform: `translateX(-${current * 100}%)`,
            }}
          >
            {BANNERS.map((src, index) => (
              <Link
                key={index}
                to="/products"
                className="w-1/2 flex-shrink-0"
              >
                <div className="aspect-[2.05/1] rounded-2xl overflow-hidden">
                  <img
                    src={src}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}