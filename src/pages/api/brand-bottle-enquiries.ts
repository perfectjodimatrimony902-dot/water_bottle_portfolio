import type { NextApiRequest, NextApiResponse } from "next";
import { v2 as cloudinary } from "cloudinary";
import connectDB from "@/lib/mongodb";
import BrandBottleEnquiry from "@/lib/models/BrandBottleEnquiry";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "8mb",
    },
  },
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let uploadedLogoPublicId: string | undefined;

  try {
    if (req.method === "POST") {
      const {
        name,
        email,
        phone,
        company,
        quantity,
        bottle,
        brandName,
        labelColor,
        orientation,
        logoDataUrl,
        logoFileName,
        message,
      } = req.body;

      const cleanName = typeof name === "string" ? name.trim() : "";
      const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
      const cleanPhone = typeof phone === "string" ? phone.trim() : "";
      const requestedQuantity = Number(quantity);

      if (!cleanName || !cleanEmail || !cleanPhone || !emailPattern.test(cleanEmail)) {
        return res.status(400).json({ success: false, message: "Enter a valid name, email, and phone number." });
      }
      if (!Number.isInteger(requestedQuantity) || requestedQuantity < 500) {
        return res.status(400).json({ success: false, message: "Minimum order quantity is 500 boxes." });
      }
      if (
        !bottle ||
        !["premium", "mineral"].includes(bottle.category) ||
        typeof bottle.variantLabel !== "string" ||
        typeof bottle.size !== "string" ||
        !Number.isInteger(Number(bottle.perBox)) ||
        !Number.isFinite(Number(bottle.pricePerBox)) ||
        !/^#[0-9a-fA-F]{6}$/.test(labelColor) ||
        !["upright", "rotated"].includes(orientation)
      ) {
        return res.status(400).json({ success: false, message: "The selected bottle design is invalid." });
      }

      let logoUrl: string | undefined;
      let logoStorageFallback = false;
      if (logoDataUrl) {
        if (
          typeof logoDataUrl !== "string" ||
          !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(logoDataUrl)
        ) {
          return res.status(400).json({ success: false, message: "Upload a PNG, JPG, or WebP logo." });
        }

        try {
          const logoUpload = await cloudinary.uploader.upload(logoDataUrl, {
            folder: "brand-bottle-enquiries",
            resource_type: "image",
            allowed_formats: ["jpg", "jpeg", "png", "webp"],
          });
          logoUrl = logoUpload.secure_url;
          uploadedLogoPublicId = logoUpload.public_id;
        } catch (uploadError) {
          console.error("Cloudinary logo upload failed; retaining the logo with the enquiry:", uploadError);
          logoUrl = logoDataUrl;
          logoStorageFallback = true;
        }
      }

      await connectDB();
      const enquiry = await BrandBottleEnquiry.create({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        company: typeof company === "string" ? company.trim() : "",
        quantity: requestedQuantity,
        category: bottle.category,
        variantLabel: bottle.variantLabel.trim(),
        size: bottle.size.trim(),
        perBox: Number(bottle.perBox),
        pricePerBox: Number(bottle.pricePerBox),
        brandName: typeof brandName === "string" ? brandName.trim() : "",
        labelColor,
        orientation,
        logoUrl,
        logoFileName: typeof logoFileName === "string" ? logoFileName.trim() : "",
        message: typeof message === "string" ? message.trim() : "",
      });

      return res.status(201).json({ success: true, id: enquiry.id, logoStorageFallback });
    }

    await connectDB();

    if (req.method === "GET") {
      const enquiries = await BrandBottleEnquiry.find().sort({ createdAt: -1 }).lean();
      return res.status(200).json({
        success: true,
        data: enquiries.map(({ _id, ...enquiry }) => ({ ...enquiry, id: _id.toString() })),
      });
    }

    if (req.method === "PATCH") {
      const id = typeof req.query.id === "string" ? req.query.id : "";
      const { status } = req.body;
      if (!id || !["new", "contacted", "closed"].includes(status)) {
        return res.status(400).json({ success: false, message: "A valid id and status are required." });
      }

      const enquiry = await BrandBottleEnquiry.findByIdAndUpdate(id, { status }, { new: true }).lean();
      if (!enquiry) return res.status(404).json({ success: false, message: "Enquiry not found." });
      return res.status(200).json({ success: true });
    }

    if (req.method === "DELETE") {
      const id = typeof req.query.id === "string" ? req.query.id : "";
      if (!id) return res.status(400).json({ success: false, message: "An enquiry id is required." });

      const enquiry = await BrandBottleEnquiry.findByIdAndDelete(id);
      if (!enquiry) return res.status(404).json({ success: false, message: "Enquiry not found." });
      return res.status(200).json({ success: true });
    }

    res.setHeader("Allow", ["GET", "POST", "PATCH", "DELETE"]);
    return res.status(405).json({ success: false, message: "Method not allowed." });
  } catch (error) {
    if (uploadedLogoPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedLogoPublicId, { resource_type: "image" });
      } catch (cleanupError) {
        console.error("Failed to clean up uploaded brand enquiry logo:", cleanupError);
      }
    }
    console.error("Brand bottle enquiry API error:", error);
    return res.status(500).json({ success: false, message: "Unable to process your enquiry. Please try again." });
  }
}
