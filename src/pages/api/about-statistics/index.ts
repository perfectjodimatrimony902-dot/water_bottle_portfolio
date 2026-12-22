import type { NextApiRequest, NextApiResponse } from "next";
import connectDB from "@/lib/mongodb";
import AboutStatistics from "@/lib/models/AboutStatistics";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await connectDB();

  try {
    if (req.method === "GET") {
      // Fetch all statistics sorted by display order
      const statistics = await AboutStatistics.find().sort({ displayOrder: 1 });

      return res.status(200).json({ success: true, data: statistics });
    }

    if (req.method === "POST") {
      const { icon, number, suffix, label, displayOrder, isActive } = req.body;

      // Validation
      if (!icon || !number || !suffix || !label) {
        return res.status(400).json({ success: false, message: "Icon, number, suffix, and label are required." });
      }

      if (typeof displayOrder !== 'number') {
        return res.status(400).json({ success: false, message: "Display order must be a number." });
      }

      // Create new statistic
      const newStatistic = await AboutStatistics.create({
        icon,
        number,
        suffix,
        label,
        displayOrder: displayOrder || 0,
        isActive: isActive !== undefined ? isActive : true,
      });

      return res.status(201).json({ success: true, data: newStatistic });
    }

    if (req.method === "PUT") {
      const { id, icon, number, suffix, label, displayOrder, isActive } = req.body;

      if (!id) {
        return res.status(400).json({ success: false, message: "Statistic ID is required." });
      }

      // Update statistic
      const updatedStatistic = await AboutStatistics.findByIdAndUpdate(
        id,
        { icon, number, suffix, label, displayOrder, isActive },
        { new: true, runValidators: true }
      );

      if (!updatedStatistic) {
        return res.status(404).json({ success: false, message: "Statistic not found" });
      }

      return res.status(200).json({ success: true, data: updatedStatistic });
    }

    if (req.method === "DELETE") {
      const { id } = req.query;

      if (!id || typeof id !== 'string') {
        return res.status(400).json({ success: false, message: "Statistic ID is required" });
      }

      const deletedStatistic = await AboutStatistics.findByIdAndDelete(id);

      if (!deletedStatistic) {
        return res.status(404).json({ success: false, message: "Statistic not found" });
      }

      return res.status(200).json({ success: true, message: "Statistic deleted successfully" });
    }

    return res.status(405).json({ success: false, message: "Method not allowed" });
  } catch (error: any) {
    console.error("About Statistics API error:", error);
    return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
}
