import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import * as XLSX from "xlsx";
import type { Car, Sale } from "./types";

export function exportInventoryToPdf(cars: Car[]) {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("CarBond - Inventory Report", 14, 22);
  doc.setFontSize(10);
  doc.text(`Exported: ${new Date().toLocaleDateString()}`, 14, 30);

  autoTable(doc, {
    startY: 38,
    head: [["Vehicle", "Year", "Price", "Mileage", "VIN", "Color", "Status"]],
    body: cars.map((c) => [
      `${c.make} ${c.model}`,
      String(c.year),
      `$${c.price.toLocaleString()}`,
      `${c.mileage.toLocaleString()} mi`,
      c.vin,
      c.color,
      c.status,
    ]),
    theme: "grid",
    headStyles: { fillColor: [217, 119, 6] },
  });

  doc.save(`inventory-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportInventoryToExcel(cars: Car[]) {
  const data = cars.map((c) => ({
    Vehicle: `${c.make} ${c.model}`,
    Year: c.year,
    Price: c.price,
    Mileage: c.mileage,
    VIN: c.vin,
    Color: c.color,
    Status: c.status,
    Description: c.description ?? "",
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Inventory");
  XLSX.writeFile(wb, `inventory-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportSalesToPdf(
  sales: Sale[],
  getCarById: (id: string) => Car | undefined
) {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("CarBond - Sales Report", 14, 22);
  doc.setFontSize(10);
  doc.text(`Exported: ${new Date().toLocaleDateString()}`, 14, 30);

  const body = sales
    .sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime())
    .map((s) => {
      const car = getCarById(s.carId);
      return [
        new Date(s.saleDate).toLocaleDateString(),
        car ? `${car.year} ${car.make} ${car.model}` : "—",
        s.buyerName,
        s.buyerPhone,
        `$${s.salePrice.toLocaleString()}`,
        s.soldBy,
      ];
    });

  autoTable(doc, {
    startY: 38,
    head: [["Date", "Vehicle", "Buyer", "Phone", "Sale Price", "Sold By"]],
    body,
    theme: "grid",
    headStyles: { fillColor: [217, 119, 6] },
  });

  doc.save(`sales-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportSalesToExcel(
  sales: Sale[],
  getCarById: (id: string) => Car | undefined
) {
  const sorted = [...sales].sort(
    (a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime()
  );
  const data = sorted.map((s) => {
    const car = getCarById(s.carId);
    return {
      Date: new Date(s.saleDate).toLocaleDateString(),
      Vehicle: car ? `${car.year} ${car.make} ${car.model}` : "—",
      "Buyer Name": s.buyerName,
      "Buyer Phone": s.buyerPhone,
      "Sale Price": s.salePrice,
      "Sold By": s.soldBy,
      Notes: s.notes ?? "",
    };
  });
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sales");
  XLSX.writeFile(wb, `sales-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
