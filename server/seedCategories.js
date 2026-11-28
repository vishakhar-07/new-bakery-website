
const mongoose = require("mongoose");
require("dotenv").config();

const Category = require("./models/Category");
const SubCategory = require("./models/SubCategory");

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const categories = [
      {
        name: "Cakes",
        slug: "cakes",
        sortOrder: 1,
      },
      {
        name: "Pastry",
        slug: "pastry",
        sortOrder: 2,
      },
      {
        name: "Chocolates",
        slug: "chocolates",
        sortOrder: 3,
      },
    ];

    for (const item of categories) {
      await Category.updateOne(
        { slug: item.slug },
        { $setOnInsert: item },
        { upsert: true }
      );
    }

    const cakeCategory = await Category.findOne({
      slug: "cakes",
    });

    const subCategories = [
      { name: "Wedding", slug: "wedding", sortOrder: 1 },
      { name: "Birthday", slug: "birthday", sortOrder: 2 },
      { name: "Flower", slug: "flower", sortOrder: 3 },
      { name: "Custom", slug: "custom", sortOrder: 4 },
    ];

    for (const item of subCategories) {
      await SubCategory.updateOne(
        {
          category: cakeCategory._id,
          slug: item.slug,
        },
        {
          $setOnInsert: {
            ...item,
            category: cakeCategory._id,
          },
        },
        { upsert: true }
      );
    }

    console.log("Categories and subcategories seeded successfully!");
  } catch (error) {
    console.error("Seeding error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedCategories();
