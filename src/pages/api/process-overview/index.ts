import type { NextApiRequest, NextApiResponse } from "next";
import connectDB from "@/lib/mongodb";
import ProcessOverview from "@/lib/models/ProcessOverview";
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
      // Fetch the single process overview document (most recent one)
      const processOverview = await ProcessOverview.findOne().sort({ createdAt: -1 });

      if (!processOverview) {
        return res.status(200).json({ success: true, data: null });
      }

      return res.status(200).json({ success: true, data: processOverview });
    }

    if (req.method === "POST") {
      const { imageUrl, publicId } = req.body;

      if (!imageUrl || !publicId) {
        return res.status(400).json({ success: false, message: "Image URL and public ID are required." });
      }

      // Delete any existing process overview and its Cloudinary image
      const existingOverview = await ProcessOverview.findOne().sort({ createdAt: -1 });
      if (existingOverview && existingOverview.publicId) {
        try {
          await cloudinary.uploader.destroy(existingOverview.publicId);
          console.log(`Deleted old process overview image from Cloudinary: ${existingOverview.publicId}`);
        } catch (err) {
          console.error("Failed to delete old process overview image from Cloudinary:", err);
        }
        await ProcessOverview.deleteMany({});
      }

      // Create new process overview
      const newOverview = await ProcessOverview.create({
        imageUrl,
        publicId,
      });

      return res.status(201).json({ success: true, data: newOverview });
    }

    if (req.method === "DELETE") {
      // Find and delete the process overview
      const overview = await ProcessOverview.findOne().sort({ createdAt: -1 });

      if (!overview) {
        return res.status(404).json({ success: false, message: "No process overview found" });
      }

      // Delete from Cloudinary
      if (overview.publicId) {
        try {
          const destroyResult = await cloudinary.uploader.destroy(overview.publicId);
          console.log(`Cloudinary process overview image delete result:`, destroyResult);
        } catch (err) {
          console.error("Failed to delete process overview image from Cloudinary:", err);
        }
      }

      await ProcessOverview.deleteMany({});

      return res.status(200).json({ success: true, message: "Process overview deleted successfully" });
    }

    return res.status(405).json({ success: false, message: "Method not allowed" });
  } catch (error: any) {
    console.error("Process Overview API error:", error);
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
}
