import type { NextApiRequest, NextApiResponse } from "next";
import connectDB from "@/lib/mongodb";
import LearnBeyondWork from "@/lib/models/LearnBeyondWork";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await connectDB();

  try {
    if (req.method === "GET") {
      const images = await LearnBeyondWork.find().sort({ displayOrder: 1, createdAt: 1 });
      return res.status(200).json({ success: true, data: images });
    }

    if (req.method === "POST") {
      const { image, imagePublicId, title, displayOrder } = req.body;

      if (!image || !imagePublicId) {
        return res.status(400).json({ success: false, message: "Image URL and public ID are required." });
      }

      const newImage = await LearnBeyondWork.create({
        image,
        imagePublicId,
        title: title || "",
        displayOrder: displayOrder || 0,
      });

      return res.status(201).json({ success: true, data: newImage });
    }

    if (req.method === "DELETE") {
      const { id } = req.query;

      if (!id || typeof id !== 'string') {
        return res.status(400).json({ success: false, message: "Image ID is required" });
      }

      const item = await LearnBeyondWork.findById(id);

      if (!item) {
        return res.status(404).json({ success: false, message: "Image not found" });
      }

      if (item.imagePublicId) {
        try {
          await cloudinary.uploader.destroy(item.imagePublicId);
        } catch (err) {
          console.error("Failed to delete image from Cloudinary:", err);
        }
      }

      await LearnBeyondWork.findByIdAndDelete(id);

      return res.status(200).json({ success: true, message: "Image deleted successfully" });
    }

    return res.status(405).json({ success: false, message: "Method not allowed" });
  } catch (error: any) {
    console.error("Learn Beyond Work API error:", error);
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
}
