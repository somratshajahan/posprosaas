import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getDb, getMongoClient } from "@/lib/db";

const db = await getDb();
const client = await getMongoClient();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
   
    client,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "business",
        input: false,
      },
      businessCategory: {
        type: "string",
        required: false,
      },
      phone: {
        type: "string",
        required: false,
      },
      companyAddress: {
        type: "string",
        required: false,
      },
      startingBalance: {
        type: "number",
        required: false,
        defaultValue: 0,
      },
    },
  },
  plugins: [nextCookies()],
});