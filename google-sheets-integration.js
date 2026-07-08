/**
 * ═══════════════════════════════════════════════════════════════════════════
 * NAWABEAUTY.SHOP - Google Sheets Integration for Order Management
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * INSTRUCTIONS FOR SETUP:
 * 1. Open your Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete any existing code and paste this entire file
 * 4. Save the project (name it "NAWABEAUTY Orders")
 * 5. Click "Run" on doPost() to authorize permissions
 * 6. Go to Deploy > New Deployment > Web App
 * 7. Set access to "Anyone" and deploy
 * 8. Copy the Web App URL and add it as SHEET_WEBHOOK_URL in your backend .env
 * 
 * SHEET STRUCTURE (First Row = Headers):
 * Column A: Timestamp    Column G: Payment Method
 * Column B: Order #      Column H: Total (SAR)
 * Column C: Customer     Column I: Status
 * Column D: Phone        Column J: Items
 * Column E: Email        Column K: Source
 * Column F: Address      Column L: City
 * ═══════════════════════════════════════════════════════════════════════════
 */

const SHEET_NAME = "Orders";

// ─── Webhook Handler (POST requests from backend) ─────────────────────────
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var order = data.order;
    var items = data.items || [];

    var sheet = getOrCreateSheet();

    // Format items as text
    var itemsText = items.map(function (i) {
      return i.productName + " x" + i.quantity + " (" + i.price + " SAR)";
    }).join(" | ");

    // Build row data
    var row = [
      new Date().toISOString(),           // A: Timestamp
      order.orderNumber || "",             // B: Order #
      order.customerName || "",            // C: Customer
      order.customerPhone || "",           // D: Phone
      order.customerEmail || "",           // E: Email
      order.shippingAddress || "",         // F: Address
      order.paymentMethod || "",           // G: Payment Method
      order.total || "",                   // H: Total
      order.status || "pending",           // I: Status
      itemsText,                           // J: Items
      order.source || "website",           // K: Source
      order.city || ""                     // L: City
    ];

    sheet.appendRow(row);

    // Auto-resize columns
    sheet.autoResizeColumns(1, 12);

    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: "Order added to sheet"
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ─── GET handler (for testing) ────────────────────────────────────────────
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "active",
    message: "NAWABEAUTY Sheets Integration is running"
  })).setMimeType(ContentService.MimeType.JSON);
}

// ─── Helper: Get or create sheet ──────────────────────────────────────────
function getOrCreateSheet() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    // Create new sheet with headers
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    var headers = [
      "Timestamp", "Order #", "Customer Name", "Phone",
      "Email", "Shipping Address", "Payment Method",
      "Total (SAR)", "Status", "Items", "Source", "City"
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

    // Format header row
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#30B0D0");
    headerRange.setFontColor("#FFFFFF");

    // Freeze header row
    sheet.setFrozenRows(1);
  }

  return sheet;
}

// ─── Manual function to create sheet headers ──────────────────────────────
function setupSheet() {
  var sheet = getOrCreateSheet();
  Logger.log("Sheet '" + SHEET_NAME + "' is ready!");
  return sheet;
}

// ─── Get all orders as JSON (for external integrations) ───────────────────
function getAllOrders() {
  var sheet = getOrCreateSheet();
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var orders = [];

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var order = {};
    for (var j = 0; j < headers.length; j++) {
      order[headers[j]] = row[j];
    }
    orders.push(order);
  }

  return orders;
}

// ─── Update order status ──────────────────────────────────────────────────
function updateOrderStatus(orderNumber, newStatus) {
  var sheet = getOrCreateSheet();
  var data = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (data[i][1] === orderNumber) { // Column B = Order #
      sheet.getRange(i + 1, 9).setValue(newStatus); // Column I = Status
      return { success: true, message: "Status updated" };
    }
  }

  return { success: false, message: "Order not found" };
}

// ─── Get daily summary ────────────────────────────────────────────────────
function getDailySummary() {
  var orders = getAllOrders();
  var today = new Date().toDateString();
  var todayOrders = orders.filter(function (o) {
    return new Date(o.Timestamp).toDateString() === today;
  });

  var totalRevenue = todayOrders.reduce(function (sum, o) {
    return sum + (parseFloat(o["Total (SAR)"]) || 0);
  }, 0);

  return {
    date: today,
    orderCount: todayOrders.length,
    totalRevenue: totalRevenue.toFixed(2),
    orders: todayOrders
  };
}

// ─── Format currency helper ───────────────────────────────────────────────
function formatSAR(amount) {
  return "SAR " + parseFloat(amount).toFixed(2);
}

/**
 * TRIGGER SETUP (Optional):
 * You can set up time-driven triggers to:
 * 1. Send daily summary emails
 * 2. Archive old orders
 * 3. Sync with external systems
 * 
 * To set up: Go to Apps Script > Triggers > Add Trigger
 */

// ─── Send daily summary email (set as time-driven trigger) ────────────────
function sendDailySummaryEmail() {
  var summary = getDailySummary();
  var recipient = Session.getActiveUser().getEmail();

  var subject = "NAWABEAUTY Daily Summary - " + summary.date;
  var body = "\n" +
    "Orders Today: " + summary.orderCount + "\n" +
    "Revenue Today: SAR " + summary.totalRevenue + "\n\n" +
    "---\n" +
    "NAWABEAUTY Automated Report";

  MailApp.sendEmail(recipient, subject, body);
}
