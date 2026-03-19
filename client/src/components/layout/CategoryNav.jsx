import { useEffect, useState } from "react";
import { getCategories } from "../../services/category.service";
import { Link } from "react-router-dom";

export default function CategoryNav() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories().then(res => {
      const active = res.data.filter(c => c.status === "active");
      setCategories(active);
    });
  }, []);

  return (
    <div className="border-b bg-white">
      <div className="max-w-7xl mx-auto px-6 flex gap-6">
        {categories.map(cat => (
          <Link
            key={cat._id}
            to={`/category/${cat.slug}`}
            className="py-4 text-sm font-medium text-gray-600 hover:text-black"
          >
            {cat.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
