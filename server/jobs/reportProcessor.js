import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import nodemailer from "nodemailer";

// Indian states and cities data for reports
const indianCitiesData = [
  { name: "Delhi", demand: 7500, renewable: 15, outages: 35 },
  { name: "Mumbai", demand: 3800, renewable: 18, outages: 25 },
  { name: "Bengaluru", demand: 3200, renewable: 26, outages: 40 },
  { name: "Chennai", demand: 2800, renewable: 24, outages: 50 },
  { name: "Hyderabad", demand: 3000, renewable: 20, outages: 42 },
  { name: "Kolkata", demand: 2000, renewable: 12, outages: 45 },
  { name: "Pune", demand: 2200, renewable: 22, outages: 38 },
  { name: "Ahmedabad", demand: 2800, renewable: 28, outages: 30 },
  { name: "Jaipur", demand: 1800, renewable: 35, outages: 45 },
  { name: "Lucknow", demand: 1600, renewable: 18, outages: 55 },
  { name: "Bhopal", demand: 1400, renewable: 32, outages: 40 },
  { name: "Patna", demand: 1200, renewable: 15, outages: 65 },
  { name: "Chandigarh", demand: 400, renewable: 40, outages: 20 },
];

export default function registerReportWorker({
  connection,
  REDIS_URL,
  REPORTS_DIR,
}) {
  // Only import Worker if we have a connection (or URL)
  if (connection || REDIS_URL) {
    import("bullmq")
      .then(({ Worker }) => {
        console.log("Starting BullMQ Worker for 'reports' queue...");
        new Worker(
          "reports",
          async (job) => {
            console.log(`Processing job ${job.id}...`);
            const { range, format, email, jobId } = job.data;
            const filePath = await buildReport({ range, format, REPORTS_DIR });
            if (email) await sendEmailWithAttachment(email, filePath);
            console.log(`Job ${job.id} completed. File: ${filePath}`);
            return { filePath };
          },
          {
            connection: REDIS_URL ? { url: REDIS_URL } : connection,
          }
        );
      })
      .catch((err) => {
        console.error("Failed to load bullmq Worker:", err);
      });
  }
}

export async function generateReportImmediate({ range, format, REPORTS_DIR }) {
  return buildReport({ range, format, REPORTS_DIR });
}

async function buildReport({ range, format, REPORTS_DIR }) {
  const filename = `report_${Date.now()}.${format === "csv" ? "csv" : "pdf"}`;
  const filePath = path.join(REPORTS_DIR, filename);

  if (format === "csv") {
    // Generate India-focused CSV data
    const rows = ["City,Demand(MW),Renewable(%),Outages(min),Status"];
    indianCitiesData.forEach((city) => {
      const status =
        city.outages < 30
          ? "Excellent"
          : city.outages < 45
          ? "Good"
          : city.outages < 60
          ? "Fair"
          : "Poor";
      rows.push(
        `${city.name},${city.demand},${city.renewable},${city.outages},${status}`
      );
    });
    fs.writeFileSync(filePath, rows.join("\n"));
  } else {
    // Generate comprehensive India-focused PDF report
    const doc = new PDFDocument({ size: "A4", margin: 40 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Title page
    doc
      .fontSize(24)
      .text("India Power Supply Dashboard Report", { align: "center" });
    doc.moveDown();
    doc.fontSize(16).text("GridSense Analytics", { align: "center" });
    doc.moveDown(2);
    doc
      .fontSize(12)
      .text(`Report Period: ${range.from || "N/A"} to ${range.to || "N/A"}`);
    doc.moveDown();
    doc.text(`Generated on: ${new Date().toLocaleDateString("en-IN")}`);
    doc.moveDown(2);

    // Executive Summary
    doc.fontSize(18).text("Executive Summary");
    doc.moveDown();
    doc
      .fontSize(11)
      .text(
        "This report provides a comprehensive analysis of power supply metrics across major Indian cities and states."
      );
    doc.moveDown();

    // Total demand calculation
    const totalDemand = indianCitiesData.reduce(
      (sum, city) => sum + city.demand,
      0
    );
    const avgRenewable =
      indianCitiesData.reduce((sum, city) => sum + city.renewable, 0) /
      indianCitiesData.length;
    const avgOutages =
      indianCitiesData.reduce((sum, city) => sum + city.outages, 0) /
      indianCitiesData.length;

    doc.text(`• Total Power Demand: ${totalDemand.toLocaleString()} MW`);
    doc.text(`• Average Renewable Energy Share: ${avgRenewable.toFixed(1)}%`);
    doc.text(`• Average Monthly Outages: ${avgOutages.toFixed(1)} minutes`);
    doc.moveDown(2);

    // City-wise breakdown
    doc.fontSize(18).text("City-wise Power Supply Metrics");
    doc.moveDown();

    let currentY = doc.y;

    indianCitiesData.forEach((city, index) => {
      // Check for page break
      if (currentY > 700) {
        doc.addPage();
        currentY = 50; // Reset Y for new page
      }

      // City Header
      doc
        .fontSize(12)
        .fillColor("#000000")
        .font("Helvetica-Bold")
        .text(`${index + 1}. ${city.name} Utility Area`, 50, currentY, {
          underline: true,
        });

      currentY += 20;

      // Metrics block
      doc.font("Helvetica").fontSize(10).fillColor("#333333");

      const col1 = 65; // Indent
      const col2 = 300; // Second column

      const row1Y = currentY;
      doc.text(`Power Demand: ${city.demand.toLocaleString()} MW`, col1, row1Y);
      doc.text(`Renewable Share: ${city.renewable}%`, col2, row1Y);

      currentY += 15;

      const row2Y = currentY;
      doc.text(`Avg Outages: ${city.outages} mins/mo`, col1, row2Y);

      // Status indicator
      const statusText =
        city.outages < 30
          ? "Excellent"
          : city.outages < 45
          ? "Good"
          : city.outages < 60
          ? "Fair"
          : "Poor";

      doc
        .font("Helvetica-Bold")
        .text(`Grid Stability: ${statusText}`, col2, row2Y);

      currentY += 30; // Space between cities
    });

    // Update doc.y to match our manual tracking so subsequent text works
    doc.y = currentY;

    doc.moveDown(2);

    // Recommendations
    doc.fontSize(18).text("Key Insights & Recommendations");
    doc.moveDown();
    doc
      .fontSize(10)
      .text(
        "1. Cities with high renewable energy share (Chandigarh, Jaipur) show better grid stability."
      );
    doc.text(
      "2. Patna and Lucknow require infrastructure improvements to reduce outage durations."
    );
    doc.text(
      "3. Metropolitan cities (Delhi, Mumbai) maintain consistent power supply despite high demand."
    );
    doc.text(
      "4. Renewable energy adoption should be prioritized in cities with lower green energy percentages."
    );

    doc.end();
    await new Promise((resolve) => stream.on("finish", resolve));
  }
  return filePath;
}

export async function sendEmailWithAttachment(to, filePath) {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.example.com",
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
    await transporter.sendMail({
      from: process.env.SMTP_USER || "noreply@gridsense.local",
      to,
      subject: "India Power Supply Dashboard Report",
      text: "Attached is your requested India power supply analytics report.",
      attachments: [{ filename: path.basename(filePath), path: filePath }],
    });
  } catch (e) {
    console.log("Email send skipped:", e.message);
  }
}
