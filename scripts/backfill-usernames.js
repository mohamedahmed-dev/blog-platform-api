/* eslint-disable no-console */
const mongoose = require("mongoose");
require("dotenv").config();

const User = require("../models/users");

const slugify = (value) => {
  if (!value) return null;
  const cleaned = String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/g, "");
  return cleaned || null;
};

const ensureUniqueUsername = async (base) => {
  if (!base) return null;
  let candidate = base;
  let counter = 0;

  while (await User.exists({ username: candidate })) {
    counter += 1;
    candidate = `${base}${counter}`;
  }

  return candidate;
};

const run = async () => {
  await mongoose.connect(`${process.env.MONGO_URI}/${process.env.DB_NAME}`);

  const users = await User.find({
    $or: [{ username: { $exists: false } }, { username: null }, { username: "" }],
  });

  console.log(`Found ${users.length} user(s) missing username.`);

  for (const user of users) {
    const base = slugify(user.name) || slugify(user.email?.split("@")[0]);
    const username = await ensureUniqueUsername(base || `user${Date.now()}`);

    user.username = username;
    await user.save();
    console.log(`Updated ${user.email} -> ${username}`);
  }

  await mongoose.disconnect();
  console.log("Backfill complete.");
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
